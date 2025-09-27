<?php

namespace App\Services;

use App\Models\VideoFeedModel;
use GuzzleHttp\Client;
use Illuminate\Support\Facades\Log;

class VideoFeedService
{
    protected $videoFeedModel;
    protected $utilitiesService;
    
    public function __construct(VideoFeedModel $videoFeedModel, UtilitiesService $utilitiesService)
    {
        $this->videoFeedModel = $videoFeedModel;
        $this->utilitiesService = $utilitiesService;
    }
    
    /**
     * Get paginated video feeds
     * 
     * @param int $page Page number (1-based)
     * @param int $perPage Items per page
     * @return array
     */
    public function getPaginatedFeeds(int $page = 1, int $perPage = 50): array
    {
        return $this->videoFeedModel->getPaginated($page, $perPage);
    }
    
    /**
     * Update multiple video feed records
     * 
     * @param array $records Array of records with id, status, and meta
     * @return array Results with success and failure counts
     */
    public function updateFeeds(array $records): array
    {
        return $this->videoFeedModel->bulkUpdate($records);
    }
    
    /**
     * Delete multiple video feed records
     * 
     * @param array $ids Array of record IDs
     * @return int Number of deleted records
     */
    public function deleteFeeds(array $ids): int
    {
        return $this->videoFeedModel->bulkDelete($ids);
    }
    // WE USE IT IN : FOR CLEANING THE URL IN public function processVideoFeed in VideoFeedService.php
    private function cleanUrl(string $url): string
    {
        return trim($url);
    }

    /**
     * Process video feed creation
     * 
     * @param string $link Original video link
     * @return array Response with status and messages
     */
    public function processVideoFeed(string $link): array
    {
        try {
            // CLEANING THE URL FROM THE EXTRA SPACES
            $link = $this->cleanUrl($link);            
            
            // Generate a unique filename based on timestamp
            $timestamp = time();
            $filename = "video_feed_{$timestamp}.mp4";
            
            // Step 1: Download and upload to S3
            $result = $this->utilitiesService->downloadThenUploadToS3(
                $link, 
                'ekteb2/video_feed/', 
                $filename
            );
            
            if (!$result || !isset($result['url'])) {
                return [
                    'success' => false,
                    'message' => 'Failed to download and upload video'
                ];
            }
            
            // Create initial meta with values from downloadThenUploadToS3
            $meta = [
                'link' => $link,
                'video_url' => $result['url'],
                'original_title' => $result['title'] ?? 'normal title',
                'original_description' => $result['description'] ?? 'normal description',
            ];
            
            // Insert into database
            $videoFeedId = $this->videoFeedModel->insert($link, $result['url'], $meta);
            
            if (!$videoFeedId) {
                return [
                    'success' => false,
                    'message' => 'Failed to create video feed record'
                ];
            }
            
            // Step 2: Translate metadata
            $translatedMeta = $this->translate_meta_api($meta['original_title'], $meta['original_description']);
            
            // Merge translated meta
            $meta = array_merge($meta, $translatedMeta);
            
            // Step 3: Add additional metadata
            $meta['source'] = '';
            $meta['location'] = '';
            
            // Update meta in database
            $this->videoFeedModel->updateMeta($videoFeedId, $meta);
            
            // Step 4: Fetch video duration
            $durationResult = $this->utilitiesService->fetchVideoDuration($link);
            
            // Check for either 'len' (API response) or 'duration' (possible alternate key)
            if (isset($durationResult['len'])) {
                $meta['start_time'] = '00:00:00';
                $meta['end_time'] = $durationResult['len'];
                
                // Update meta again with duration info
                $this->videoFeedModel->updateMeta($videoFeedId, $meta);
            }
            // Log duration fetching results
            Log::info('Video duration fetching', [
                'video_id' => $videoFeedId,
                'link' => $link,
                'duration_result' => $durationResult
            ]);
            
            // Step 5: Update status to 1 (completed)
            $this->videoFeedModel->updateStatus($videoFeedId, 1);
            
            return [
                'success' => true,
                'message' => 'Video feed created successfully',
                'id' => $videoFeedId
            ];
            
        } catch (\Exception $e) {
            Log::error('Error in processVideoFeed', [
                'link' => $link,
                'error' => $e->getMessage()
            ]);
            
            return [
                'success' => false,
                'message' => 'Error processing video feed: ' . $e->getMessage()
            ];
        }
    }
    
    /**
     * Translate metadata using OpenAI API
     * 
     * @param string $title
     * @param string $description
     * @return array
     */
    public function translate_meta_api(string $title, string $description): array
    {
        try {
            $client = new Client();
            $openAiKey = env('OPEN_AI_KEY');
            
            if (!$openAiKey) {
                Log::error('OpenAI API key not found');
                return [
                    'title_ar' => $title,
                    'description_ar' => $description,
                    'title_en' => $title,
                    'description_en' => $description,
                    'title_tr' => $title,
                    'description_tr' => $description
                ];
            }
            
            $response = $client->post('https://api.openai.com/v1/chat/completions', [
                'headers' => [
                    'Authorization' => 'Bearer ' . $openAiKey,
                    'Content-Type' => 'application/json',
                ],
                'json' => [
                    'model' => 'gpt-4o',
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => 'You are a translation assistant that translates text into Arabic, English, and Turkish. Return only a JSON object with the translations in the format: {"title_ar": "...", "description_ar": "...", "title_en": "...", "description_en": "...", "title_tr": "...", "description_tr": "..."}'
                        ],
                        [
                            'role' => 'user',
                            'content' => "Please translate the following title and description into Arabic, English, and Turkish:\n\nTitle: {$title}\nDescription: {$description}"
                        ]
                    ],
                    'temperature' => 0.3,
                ],
                'timeout' => 30,
            ]);
            
            $result = json_decode($response->getBody()->getContents(), true);
            
            if (!isset($result['choices'][0]['message']['content'])) {
                throw new \Exception('Invalid response from OpenAI API');
            }
            
            $content = $result['choices'][0]['message']['content'];
            
            // Extract JSON from response (in case there's additional text)
            preg_match('/\{.*\}/s', $content, $matches);
            
            if (empty($matches)) {
                throw new \Exception('Could not extract JSON from API response');
            }
            
            $translations = json_decode($matches[0], true);
            
            // Validate the structure
            $requiredKeys = ['title_ar', 'description_ar', 'title_en', 'description_en', 'title_tr', 'description_tr'];
            foreach ($requiredKeys as $key) {
                if (!isset($translations[$key])) {
                    Log::warning('Missing translation key: ' . $key);
                    $translations[$key] = $key === 'title_ar' || $key === 'title_en' || $key === 'title_tr' 
                        ? $title 
                        : $description;
                }
            }
            
            return $translations;
            
        } catch (\Exception $e) {
            Log::error('Error in translate_meta_api', [
                'error' => $e->getMessage()
            ]);
            
            // Return fallback translations
            return [
                'title_ar' => $title,
                'description_ar' => $description,
                'title_en' => $title,
                'description_en' => $description,
                'title_tr' => $title,
                'description_tr' => $description

            ];

        }
    }
    

}
