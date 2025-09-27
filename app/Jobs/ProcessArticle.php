<?php

namespace App\Jobs;

use App\Models\ArticleModel;
use App\Services\ArticleService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ProcessArticle implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    // 60 minutes timeout for processing long articles
    public int $timeout = 3600;
    
    // Max tokens to send to OpenAI in each chunk (8000 words ≈ 10,000 tokens)
    protected int $maxChunkSize = 8000;

    /**
     * Create a new job instance.
     *
     * @param int $articleId
     */
    public function __construct(public int $articleId) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            // Get article data from the database
            $articleModel = new ArticleModel();
            $article = $articleModel->getArticleById($this->articleId);
            
            if (!$article) {
                Log::error('ProcessArticle: article not found', [
                    'article_id' => $this->articleId,
                ]);
                return;
            }
            
            // Extract article content and metadata
            $articleContent = $article['meta']['article'] ?? '';
            $articleTitle = $article['meta']['title'] ?? '';
            $translatedLang = $article['meta']['translated_language'] ?? 'en';
            $platformId = $article['platform_id'];
            
            if (empty($articleContent)) {
                Log::error('ProcessArticle: article content is empty', [
                    'article_id' => $this->articleId,
                ]);
                return;
            }

            // Update status to processing/translating (1)
            $articleModel->updateArticleStatus($this->articleId, 1);
            
            // Get translation prompt for the platform
            $prompt = $articleModel->getArticlePromptForPlatform($platformId);
            
            // Use enhanced default prompt if none is configured
            if (empty($prompt)) {
                $prompt = "You are a professional translator with expertise in historical, political, and cultural contexts. 
                Translate this article with high accuracy, ensuring:
                1. All official terms, historical events, political entities, and personal names are translated using their exact official designations in the target language.
                2. Political and historical terminology must be precise (e.g., use 'Irish Republican Army (IRA)' not just 'Irish Army').
                3. Maintain the original paragraph structure.
                4. Preserve all formatting, numbers, dates, and references exactly as they appear.
                5. Ensure accurate translation of specialized terms relevant to the article's domain.";
            }
            
            // Split article into chunks
            $chunks = $this->splitArticleIntoChunks($articleContent);
            
            // Translate each chunk
            $translatedChunks = [];
            foreach ($chunks as $index => $chunk) {
                Log::info('ProcessArticle: translating chunk', [
                    'article_id' => $this->articleId,
                    'chunk_index' => $index,
                    'chunk_size' => strlen($chunk),
                ]);
                
                $translatedChunk = $this->translateWithOpenAI($chunk, $translatedLang, $prompt);
                if ($translatedChunk) {
                    $translatedChunks[] = $translatedChunk;
                }
            }
            
            // Translate the title
            $translatedTitle = $this->translateWithOpenAI($articleTitle, $translatedLang, $prompt);
            
            // Generate detailed summary with specific requirements
            $summaryPrompt = "You are an expert analyzer of political and historical content. 
            Create a detailed and comprehensive summary of the following article in exactly 5 paragraphs that cover:
            
            Paragraph 1: Origins and foundational context
            Paragraph 2: Key historical developments and significant events
            Paragraph 3: Main ideological positions and strategies
            Paragraph 4: Comparative analysis with similar organizations or movements (if relevant)
            Paragraph 5: Current situation and future implications
            
            Each paragraph should be substantive (4-6 sentences) and capture important details.
            Ensure the use of precise, accurate terminology for all political entities, historical events, and key figures.";
            
            $summary = $this->translateWithOpenAI($articleContent, $translatedLang, $summaryPrompt);
            
            // Process the translated chunks into paragraphs array
            $paragraphs = [];
            foreach ($translatedChunks as $chunk) {
                // Split chunks into paragraphs by double newlines
                $chunkParagraphs = preg_split('/\n\s*\n/', $chunk);
                foreach ($chunkParagraphs as $paragraph) {
                    // Trim and add non-empty paragraphs
                    $paragraph = trim($paragraph);
                    if (!empty($paragraph)) {
                        $paragraphs[] = $paragraph;
                    }
                }
            }
            
            // Update article with translations
            $articleModel->updateArticleMeta($this->articleId, [
                'article_translated' => json_encode($paragraphs, JSON_UNESCAPED_UNICODE),
                'title_translated' => $translatedTitle,
                'summary' => $summary,
            ]);
            
            // Update status to completed (2)
            $articleModel->updateArticleStatus($this->articleId, 2);
            
            Log::info('ProcessArticle: completed successfully', [
                'article_id' => $this->articleId,
            ]);
        } catch (\Exception $e) {
            Log::error('ProcessArticle: exception occurred', [
                'article_id' => $this->articleId,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }
    
    /**
     * Split a long article into smaller chunks for processing
     *
     * @param string $article The article text
     * @return array Array of article chunks
     */
    protected function splitArticleIntoChunks(string $article): array
    {
        // Split by words (approximate word count)
        $words = preg_split('/\s+/', $article);
        
        if (count($words) <= $this->maxChunkSize) {
            return [$article];
        }
        
        $chunks = [];
        $chunkWords = [];
        $wordCount = 0;
        
        foreach ($words as $word) {
            $chunkWords[] = $word;
            $wordCount++;
            
            if ($wordCount >= $this->maxChunkSize) {
                $chunks[] = implode(' ', $chunkWords);
                $chunkWords = [];
                $wordCount = 0;
            }
        }
        
        // Add the last chunk if there are remaining words
        if (!empty($chunkWords)) {
            $chunks[] = implode(' ', $chunkWords);
        }
        
        return $chunks;
    }
    
    /**
     * Translate text using OpenAI API
     *
     * @param string $text The text to translate
     * @param string $targetLanguage The target language
     * @param string $prompt The translation prompt
     * @return string|null The translated text or null on failure
     */
    protected function translateWithOpenAI(string $text, string $targetLanguage, string $prompt): ?string
    {
        try {
            $apiKey = env('OPEN_AI_KEY');
            
            if (empty($apiKey)) {
                Log::error('OpenAI API key is missing');
                return null;
            }
            
            // Build the complete system prompt
            $systemPrompt = $prompt;
            
            // Create user message with target language instruction
            $userMessage = "Translate the following text to {$targetLanguage}:\n\n{$text}";
            
            // Make API request to OpenAI with increased timeout
            $response = Http::timeout(3600)->withHeaders([
                'Content-Type' => 'application/json',
                'Authorization' => 'Bearer ' . $apiKey,
            ])->post('https://api.openai.com/v1/chat/completions', [
                'model' => 'gpt-4o',
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => $systemPrompt,
                    ],
                    [
                        'role' => 'user',
                        'content' => $userMessage,
                    ],
                ],
                'temperature' => 0.3,
                'max_tokens' => 4096,
            ]);
            
            if (!$response->successful()) {
                Log::error('OpenAI API request failed', [
                    'status' => $response->status(),
                    'response' => $response->json(),
                ]);
                return null;
            }
            
            $responseData = $response->json();
            
            // Extract the translated text from the response
            if (isset($responseData['choices'][0]['message']['content'])) {
                return $responseData['choices'][0]['message']['content'];
            }
            
            Log::error('Unexpected response format from OpenAI', [
                'response' => $responseData,
            ]);
            return null;
        } catch (\Exception $e) {
            Log::error('Exception while translating with OpenAI', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            
            return null;
        }
    }
}