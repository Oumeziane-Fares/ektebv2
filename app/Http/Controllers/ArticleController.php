<?php

namespace App\Http\Controllers;

use App\Models\ArticleModel;
use App\Services\ArticleService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use PhpOffice\PhpWord\IOFactory;

class ArticleController extends Controller
{
    /**
     * Display the form to create a new article
     * 
     * @return Response
     */
    public function create(): Response
    {
        $model = new ArticleModel();
        $platforms = $model->getPlatforms(
            auth()->id(), 
            isRoot() || isGeneralCoordinator()
        );

        return Inertia::render('articles/create', [
            'platforms' => $platforms
        ]);
    }

    /**
     * Store new article(s)
     * 
     * @param Request $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function store(Request $request)
    {
        // Log the incoming request data
        \Log::info('Article Store Method Called', [
            'request_data' => $request->all(),
            'request_has_file' => $request->hasFile('file'),
            'user_id' => auth()->id()
        ]);
        
        // Determine upload_mode based on whether URLs are provided
        $urls = $request->input('urls', []);
        $hasUrls = !empty($urls) && !empty(array_filter($urls)); // Check if URLs array is not empty and has non-empty values
        $uploadMode = !$hasUrls; // If no URLs, then it's upload mode (true), otherwise URL mode (false)
        
        \Log::info('Upload Mode Determined', [
            'upload_mode' => $uploadMode,
            'has_urls' => $hasUrls,
            'urls_count' => count(array_filter($urls))
        ]);
        
        $articleService = new ArticleService();
        $userId = auth()->id();
        $articleIds = [];
        
        // Define common validation rules for both modes
        $commonRules = [
            'platforms' => 'required|array|min:1',
            'platforms.*' => 'required|integer|exists:platforms,id',
            'source' => 'nullable|string|max:255',
            'website' => 'nullable|string|max:255',
            'author' => 'nullable|string|max:255',
            'date' => 'required|date_format:Y-m-d',
        ];
        
        // Specific validation rules based on mode
        $rules = [];

        if ($uploadMode) {
            // Upload mode - handle file upload submission
            \Log::info('Processing file upload mode');
            
            // File upload specific rules - don't require urls
            $rules = array_merge($commonRules, [
                'title' => 'required|string|max:255',
                'article' => 'required|string',
                'urls' => 'nullable|array', // Make URLs optional in upload mode
            ]);
            
            $validator = Validator::make($request->all(), $rules);

            if ($validator->fails()) {
                \Log::error('File upload validation failed', [
                    'errors' => $validator->errors()->toArray()
                ]);
                throw new ValidationException($validator);
            }
            
            \Log::info('File upload validation passed');

            $platforms = $request->input('platforms');
            $title = $request->input('title');
            $article = $request->input('article');
            $source = $request->input('source');
            $website = $request->input('website');
            $author = $request->input('author');
            $date = $request->input('date');
            
            \Log::info('File upload data before processing', [
                'title' => $title,
                'article_length' => strlen($article),
                'platforms_count' => count($platforms)
            ]);
            
            // For each platform, create a new article
            foreach ($platforms as $platformId) {
                \Log::info('Creating article for platform', ['platform_id' => $platformId]);
                
                $articleId = $this->storeArticleFromContent(
                    $userId,
                    $platformId,
                    $title,
                    $article,
                    $source,
                    $website,
                    $author,
                    $date
                );
                
                if ($articleId) {
                    \Log::info('Article created successfully', ['article_id' => $articleId]);
                    $articleIds[] = $articleId;
                } else {
                    \Log::error('Failed to create article for platform', ['platform_id' => $platformId]);
                }
            }
        } else {
            // URL mode - original functionality
            \Log::info('Processing URL mode');
            
            // URL specific rules
            $rules = array_merge($commonRules, [
                'urls' => 'required|array|min:1',
                'urls.*' => 'required|url',
            ]);
            
            $validator = Validator::make($request->all(), $rules);

            if ($validator->fails()) {
                \Log::error('URL mode validation failed', [
                    'errors' => $validator->errors()->toArray()
                ]);
                throw new ValidationException($validator);
            }
            
            \Log::info('URL mode validation passed');

            $urls = $request->input('urls');
            $platforms = $request->input('platforms');
            $source = $request->input('source');
            $website = $request->input('website');
            $author = $request->input('author');
            $date = $request->input('date');

            // For each URL, create an article for each platform
            foreach ($urls as $url) {
                foreach ($platforms as $platformId) {
                    // Store article and get the ID
                    $articleId = $articleService->store([
                        'url' => $url,
                        'platform_id' => $platformId,
                        'user_id' => $userId,
                        'source' => $source,
                        'website' => $website,
                        'author' => $author,
                        'date' => $date,
                    ]);
                    
                    if ($articleId) {
                        $articleIds[] = $articleId;
                    }
                }
            }
        }

        // Flash success message
        $createdCount = count($articleIds);
        $request->session()->flash('message', [
            'id' => uniqid('', true),
            'type' => 'success',
            'titleKey' => 'alerts.successTitle',
            'messageKey' => 'alerts.articleCreateSuccess',
            'extra' => ['count' => $createdCount],
        ]);

        // Redirect to articles index page
        return redirect()->route('articles.index');
    }
    
    /**
     * Store an article from uploaded content
     * 
     * @param int $userId
     * @param int $platformId
     * @param string $title
     * @param string $article
     * @param string|null $source
     * @param string|null $website
     * @param string|null $author
     * @param string $date
     * @return int|null
     */
    private function storeArticleFromContent(
        int $userId,
        int $platformId,
        string $title,
        string $article,
        ?string $source,
        ?string $website,
        ?string $author,
        string $date
    ): ?int {
        \Log::info('storeArticleFromContent called', [
            'user_id' => $userId,
            'platform_id' => $platformId,
            'title' => $title,
            'content_length' => strlen($article)
        ]);
        // Get translated language for the platform
        $videoModel = new \App\Models\VideoModel();
        $translatedLang = $videoModel->getTranslatedLang($platformId);
        
        // Prepare meta data
        $meta = [
            'article' => $article,
            'title' => $title,
            'image' => null, // No image for uploaded files
            'translated_language' => $translatedLang,
            'source' => $source ?? '',
            'website' => $website ?? '',
            'author' => $author ?? '',
            'date' => $date,
        ];
        
        try {
            // Store article in database
            $articleModel = new ArticleModel();
            
            \Log::info('Storing article in database', [
                'platform_id' => $platformId,
                'user_id' => $userId,
                'meta_keys' => array_keys($meta)
            ]);
            
            $articleId = $articleModel->store([
                'platform_id' => $platformId,
                'user_id' => $userId,
                'meta' => $meta,
            ]);
            
            \Log::info('Article stored in database', ['article_id' => $articleId]);
            
            // Dispatch job to process the article
            \App\Jobs\ProcessArticle::dispatch($articleId);
            \Log::info('ProcessArticle job dispatched', ['article_id' => $articleId]);
            
            return $articleId;
        } catch (\Exception $e) {
            \Log::error('Error in storeArticleFromContent', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return null;
        }
    }

    /**
     * Display list of articles
     * 
     * @param Request $request
     * @return Response
     */
    public function index(Request $request): Response
    {
        $page = (int) $request->query('page', 1);
        $perPage = (int) $request->query('per_page', 40);
        $platformId = $request->query('platform_id') ? (int) $request->query('platform_id') : null;
        $status = $request->query('status') ? (int) $request->query('status') : null;
        
        $model = new ArticleModel();
        $articles = $model->getArticles($page, $perPage, $platformId, $status);
        
        // Get all platforms for filter dropdown
        $platforms = $model->getPlatforms(
            auth()->id(), 
            isRoot() || isGeneralCoordinator()
        );
        
        return Inertia::render('articles/index', [
            'articles' => $articles['data'],
            'pagination' => [
                'total' => $articles['total'],
                'per_page' => $articles['per_page'],
                'current_page' => $articles['current_page'],
                'last_page' => $articles['last_page'],
            ],
            'platforms' => $platforms,
            'filters' => [
                'platform_id' => $platformId,
                'status' => $status,
            ],
        ]);
    }

    /**
     * Display article details
     * 
     * @param int $id
     * @return Response
     */
    public function show($id): Response
    {
        $model = new ArticleModel();
        $article = $model->getArticleById($id);

        if (!$article) {
            return redirect()->route('articles.index');
        }

        return Inertia::render('articles/results', [
            'article' => $article
        ]);
    }
    
    /**
     * Alias for show method to maintain compatibility with 'articles.results' route
     * 
     * @param int $id
     * @return Response
     */
    public function results($id): Response
    {
        return $this->show($id);
    }

    /**
     * Update article data
     * 
     * @param Request $request
     * @param int $id
     * @return \Illuminate\Http\RedirectResponse
     */
    public function update(Request $request, $id)
    {
        // Validate the request
        $validator = Validator::make($request->all(), [
            'title_translated' => 'nullable|string|max:255',
            'article' => 'nullable|string',
            'article_translated' => 'nullable|string',
            'summary' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        // Update article meta
        $model = new ArticleModel();
        $article = $model->getArticleById($id);
        
        if (!$article) {
            return redirect()->route('articles.index')
                ->with('error', 'Article not found.');
        }

        // Prepare meta updates
        $metaUpdates = [
            'title_translated' => $request->input('title_translated'),
            'article' => $request->input('article'),
            'article_translated' => $request->input('article_translated'),
            'summary' => $request->input('summary'),
        ];

        // Update article
        $updated = $model->updateArticleMeta($id, $metaUpdates);
        
        if ($updated) {
            // Flash success message
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'success',
                'titleKey' => 'alerts.successTitle',
                'messageKey' => 'alerts.articleUpdateSuccess',
            ]);
        } else {
            // Flash error message
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'error',
                'titleKey' => 'alerts.errorTitle',
                'messageKey' => 'alerts.articleUpdateError',
            ]);
        }
        
        return redirect()->route('articles.results', $id);
    }
    
    /**
     * Extract text from uploaded file
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function extractText(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'file' => 'required|file|mimes:doc,docx,txt,rtf,pdf|max:10240', // 10MB max
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'error' => $validator->errors()->first(),
            ], 422);
        }

        try {
            $file = $request->file('file');
            $fileName = $file->getClientOriginalName();
            $extension = $file->getClientOriginalExtension();
            
            // Create a proper temp directory with write permissions
            $tempDir = storage_path('app/temp');
            if (!file_exists($tempDir)) {
                mkdir($tempDir, 0755, true);
            }
            
            // Generate a unique filename
            $uniqueFileName = uniqid() . '_' . $fileName;
            
            // Store file using direct move instead of Laravel's store method
            $fullPath = $tempDir . '/' . $uniqueFileName;
            
            // Make sure we can move the uploaded file
            if (!$file->move($tempDir, $uniqueFileName)) {
                return response()->json([
                    'success' => false,
                    'error' => 'Failed to save the uploaded file',
                ], 500);
            }
            
            // Check if file exists and is readable
            if (!file_exists($fullPath) || !is_readable($fullPath)) {
                return response()->json([
                    'success' => false,
                    'error' => 'Cannot read the uploaded file',
                ], 500);
            }
            
            // Extract text based on file type
            $title = '';
            $text = '';
            
            switch (strtolower($extension)) {
                case 'txt':
                    // Simple text file
                    $content = file_get_contents($fullPath);
                    // Try to get first line as title
                    $lines = explode("\n", $content);
                    if (count($lines) > 0) {
                        $title = trim($lines[0]);
                        $text = trim(implode("\n", array_slice($lines, 1)));
                    } else {
                        $text = trim($content);
                    }
                    break;
                    
                case 'doc':
                case 'docx':
                    try {
                        // Add debugging info
                        \Log::info('Attempting to load Word file', [
                            'path' => $fullPath,
                            'exists' => file_exists($fullPath),
                            'size' => file_exists($fullPath) ? filesize($fullPath) : 0,
                            'readable' => is_readable($fullPath)
                        ]);
                        
                        // Use PhpOffice/PhpWord to extract text
                        $phpWord = \PhpOffice\PhpWord\IOFactory::load($fullPath);
                        $sections = $phpWord->getSections();
                        
                        // Get title from the first paragraph of the first section if available
                        if (count($sections) > 0) {
                            $firstSection = $sections[0];
                            $elements = $firstSection->getElements();
                            if (count($elements) > 0 && method_exists($elements[0], 'getText')) {
                                $title = $elements[0]->getText();
                                // Remove the title from the text content to avoid duplication
                                array_shift($elements);
                            }
                        }
                        
                        // Extract all text from the document
                        $text = '';
                        foreach ($sections as $section) {
                            foreach ($section->getElements() as $element) {
                                if (method_exists($element, 'getText')) {
                                    $text .= $element->getText() . "\n";
                                } elseif ($element instanceof \PhpOffice\PhpWord\Element\TextRun) {
                                    // Handle TextRun elements which can contain multiple text elements
                                    foreach ($element->getElements() as $textElement) {
                                        if (method_exists($textElement, 'getText')) {
                                            $text .= $textElement->getText();
                                        }
                                    }
                                    $text .= "\n";
                                }
                            }
                        }
                        
                        // If no title was extracted, use filename
                        if (empty($title)) {
                            $title = basename($fileName, '.' . $extension);
                        }
                    } catch (\Exception $e) {
                        \Log::error('Error extracting text from Word document', [
                            'message' => $e->getMessage(),
                            'file' => $fileName
                        ]);
                        
                        // Fallback to filename as title if extraction fails
                        $title = basename($fileName, '.' . $extension);
                        $text = "Error extracting text from document. Please try a different file format.";
                    }
                    break;
                    
                    // Placeholder for PDF - we're not processing PDFs for now
                    $title = basename($fileName, '.' . $extension);
                    $text = "Text extracted from PDF document: $fileName";
                    break;
                    
                default:
                    return response()->json([
                        'success' => false,
                        'error' => 'Unsupported file format',
                    ], 422);
            }
            
            // Clean up temp file and make sure operation doesn't fail silently
            if (file_exists($fullPath)) {
                unlink($fullPath);
            }
            
            return response()->json([
                'success' => true,
                'title' => $title,
                'text' => $text,
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Failed to extract text: ' . $e->getMessage(),
            ], 500);
        }
    }
}