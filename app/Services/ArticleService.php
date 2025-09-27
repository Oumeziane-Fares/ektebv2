<?php

namespace App\Services;

use App\Models\ArticleModel;
use App\Models\VideoModel;
use App\Jobs\ProcessArticle;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ArticleService
{
    /**
     * Store a new article and process it
     *
     * @param array $data Article data
     * @return int|null The article ID or null on failure
     */
    public function store(array $data): ?int
    {
        try {
            // Get article content from API
            $apiResult = $this->getArticleApi($data['url']);
            
            if (!$apiResult || !isset($apiResult['article'])) {
                Log::error('Failed to fetch article from API', [
                    'url' => $data['url'],
                    'result' => $apiResult
                ]);
                return null;
            }
            
            // Get translated language for the platform
            $videoModel = new VideoModel();
            $translatedLang = $videoModel->getTranslatedLang($data['platform_id']);
            
            // Prepare meta data
            $meta = [
                'article' => $apiResult['article'],
                'image' => $apiResult['image'] ?? null,
                'title' => $apiResult['title'] ?? '',
                'translated_language' => $translatedLang,
                'source' => $data['source'] ?? '',
                'website' => $data['website'] ?? '',
                'author' => $data['author'] ?? '',
                'date' => $data['date'],
            ];
            
            // Store article in database
            $articleModel = new ArticleModel();
            $articleId = $articleModel->store([
                'platform_id' => $data['platform_id'],
                'user_id' => $data['user_id'],
                'meta' => $meta,
            ]);
            
            // Dispatch job to process the article
            ProcessArticle::dispatch($articleId);
            
            return $articleId;
        } catch (\Exception $e) {
            Log::error('Error storing article', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return null;
        }
    }
    
    /**
     * Get article content from external API
     *
     * @param string $url The article URL
     * @return array|null API response or null on failure
     */
    public function getArticleApi(string $url): ?array
    {
        try {
            $apiUrl = "http://smd.wisdar.net/articles?url=" . urlencode($url);
            $response = Http::timeout(30)->get($apiUrl);
            
            if (!$response->successful()) {
                Log::error('Article API request failed', [
                    'url' => $url,
                    'status' => $response->status(),
                    'response' => $response->body()
                ]);
                return null;
            }
            
            return $response->json();
        } catch (\Exception $e) {
            Log::error('Exception in article API request', [
                'url' => $url,
                'message' => $e->getMessage()
            ]);
            
            return null;
        }
    }
    
    /**
     * Get article by ID
     *
     * @param int $id The article ID
     * @return array|null Article data or null if not found
     */
    public function getArticleById(int $id): ?array
    {
        $articleModel = new ArticleModel();
        return $articleModel->getArticleById($id);
    }
    
    /**
     * Update article meta with translated content
     *
     * @param int $articleId The article ID
     * @param array $translationData The translated content data
     * @return bool Success status
     */
    public function updateArticleTranslation(int $articleId, array $translationData): bool
    {
        $articleModel = new ArticleModel();
        return $articleModel->updateArticleMeta($articleId, $translationData);
    }
}
