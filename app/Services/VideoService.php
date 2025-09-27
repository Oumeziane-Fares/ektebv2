<?php

namespace App\Services;

use App\Models\VideoModel;
use App\Services\UtilitiesService;
use App\Jobs\ProcessProjectVideoDownload;
use App\Jobs\ProcessProjectVideoCut;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use GuzzleHttp\Client;




class VideoService
{


    // WE USE IT IN : FOR CREATE PAGE TO GET THE PLATFORMS IN public function create in VideoController.php
    public function getPlatforms(int $userId, bool $isAdmin = false): array
    {
        $model = new VideoModel();
        return $model->getPlatforms($userId, $isAdmin);
    }
    
    
    public function index(int $page, int $perPage, ?int $platformId, ?int $userId, ?int $status, int $isTest = 0): array
    {
        $model = new VideoModel();
        return $model->index($page, $perPage, $platformId, $userId, $status, $isTest);
    }
    
    
    public function indexTestVideos(int $page, int $perPage, ?int $platformId, ?int $userId, ?int $status, int $isTest = 1): array
    {
        $model = new VideoModel();
        return $model->index($page, $perPage, $platformId, $userId, $status, $isTest);
    }






    public function getUsers(int $userId, bool $isAdmin = false): array
    {
        $model = new VideoModel();
        return $model->getUsers($userId, $isAdmin);
    }
    












    public function store(int $userId, array $data): array
    {
        $platformIds      = array_values($data['platforms']);
        $sourceUrls       = $data['source_urls'] ?? [];
        $uploadedUrls     = $data['uploaded_urls'] ?? [];
    
        $model = new VideoModel();
        $createdVideoIds = [];
    
        DB::transaction(function () use (&$createdVideoIds, $model, $userId, $data, $platformIds, $sourceUrls, $uploadedUrls) {
            // Process uploaded files first
            foreach ($uploadedUrls as $uploadedUrl) {
                foreach ($platformIds as $platformId) {
                    // Get segments: either provided time_segments OR fallback to start/end
                    $segments = !empty($data['time_segments'])
                        ? $data['time_segments']
                        : [['start_time' => $data['start_time'] ?? null,
                            'end_time'   => $data['end_time'] ?? null,]];
    
                    foreach ($segments as $segment) {
                        // Create a video record for uploaded file
                        $videoId = $model->store(
                            $userId,
                            $platformId,
                            null,                               // source_url is null for uploaded files
                            $data['original_lang'],
                            $data['source'] ?? null,
                            $data['location'] ?? null,
                            $segment['start_time'],
                            $segment['end_time'],
                            $data['date'],
                            (bool)($data['skip_cutting'] ?? false),
                            (bool)($data['skip_transcription'] ?? false),
                            (bool)($data['auto_create_metadata'] ?? false),
                            $uploadedUrl,                       // video_url for uploaded file
                            (bool)($data['direct_montage'] ?? false),
                            $data['unique_folder'] ?? null,
                            $data['title'] ?? null,
                            (bool)($data['is_test'] ?? false)
                        );
    
                        $createdVideoIds[] = $videoId;
    
                        // Dispatch job for uploaded file (skip download)
                        ProcessProjectVideoCut::dispatch($videoId);
                    }
                }
            }
    
            // Process source URLs (external links)
            foreach ($sourceUrls as $sourceUrl) {
                foreach ($platformIds as $platformId) {
                    // Get segments: either provided time_segments OR fallback to start/end
                    $segments = !empty($data['time_segments'])
                        ? $data['time_segments']
                        : [['start_time' => $data['start_time'] ?? null,
                            'end_time'   => $data['end_time'] ?? null,]];
    
                    foreach ($segments as $segment) {
                        // Create a video record for external link
                        $videoId = $model->store(
                            $userId,
                            $platformId,
                            $sourceUrl,                         // source_url for external link
                            $data['original_lang'],
                            $data['source'] ?? null,
                            $data['location'] ?? null,
                            $segment['start_time'],
                            $segment['end_time'],
                            $data['date'],
                            (bool)($data['skip_cutting'] ?? false),
                            (bool)($data['skip_transcription'] ?? false),
                            (bool)($data['auto_create_metadata'] ?? false),
                            null,                               // video_url is null for external links
                            (bool)($data['direct_montage'] ?? false),
                            $data['unique_folder'] ?? null,
                            $data['title'] ?? null,
                            (bool)($data['is_test'] ?? false)
                        );
    
                        $createdVideoIds[] = $videoId;
    
                        // Dispatch job for external link (start with download)
                        ProcessProjectVideoDownload::dispatch($videoId);
                    }
                }
            }
        });
    
        return $createdVideoIds;
    }
    
    
    









    public function deleteVideos(array $projectIds): array
    {
        $model = new VideoModel();
        return $model->deleteVideos($projectIds);
    }



    public function addChatMessage(int $videoId, int $userId, string $message, string $type): bool
    {
        $model = new VideoModel();
        return $model->addChatMessage($videoId, $userId, $message, $type);
    }






    /**
     * Fetch file content from S3 (raw text)
     */
    public function fetchSrtContent(string $url): ?string
    {
        $response = Http::timeout(10)->get($url);
        return $response->successful() ? $response->body() : null;
    }
    
    /**
     * Generate a title from SRT content using OpenAI
     * 
     * @param string $srtContent The content of the SRT file
     * @return string|null The generated title or null on error
     */
    public function generateTitleFromSrt(string $srtContent): ?string
    {
        try {
            $apiKey = env('OPEN_AI_KEY');
            // Clean SRT content (remove timestamps and formatting)
            $cleanedContent = preg_replace('/\d+\s+\d{2}:\d{2}:\d{2},\d{3}\s+-->\s+\d{2}:\d{2}:\d{2},\d{3}\s+/m', '', $srtContent);
            $cleanedContent = preg_replace('/^\s*$/m', '', $cleanedContent);
            
            // Limit content length to avoid token limits
            $truncatedContent = mb_substr($cleanedContent, 0, 1500);

            $client = new Client();
            $response = $client->post('https://api.openai.com/v1/chat/completions', [
                'headers' => [
                    'Authorization' => 'Bearer ' . $apiKey,
                    'Content-Type' => 'application/json',
                ],
                'json' => [
                    'model' => 'gpt-4o',
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => 'You are a title generation assistant. Generate a concise, descriptive title based on the transcript provided. Only return the title, nothing else.'
                        ],
                        [
                            'role' => 'user',
                            'content' => "Generate a concise, descriptive title based on this transcript: {$truncatedContent}. Only return the title, nothing else."
                        ]
                    ],
                    'temperature' => 0.7,
                    'max_tokens' => 50
                ]
            ]);

            $result = json_decode($response->getBody()->getContents(), true);
            $title = $result['choices'][0]['message']['content'] ?? null;
            
            // Clean up the title (remove quotes if present)
            if ($title) {
                $title = trim($title, " \t\n\r\0\x0B\"'");
            }
            
            return $title;
        } catch (\Exception $e) {
            return null;
        }
    }
    






    /**
     * Parse SRT string into structured array
     */
    private function parseSrt(string $srtContent): array
    {
        $parsed = [];
    
        // Split into subtitle blocks (by empty line)
        $blocks = preg_split("/(\r\n|\n|\r){2}/", trim($srtContent));
    
        foreach ($blocks as $block) {
            $lines = preg_split("/\r\n|\n|\r/", trim($block));
            if (count($lines) < 2) continue;
    
            // ID
            $id = (int) trim($lines[0]);
    
            // Timing line must contain -->
            $timing = $lines[1] ?? '';
            if (!str_contains($timing, '-->')) continue;
    
            [$start, $end] = array_map('trim', explode('-->', $timing));
    
            // Subtitle text (remaining lines)
            $text = implode("\n", array_slice($lines, 2));
    
            $parsed[] = [
                'id'        => $id,
                'startTime' => $start,
                'endTime'   => $end,
                'text'      => $text,
            ];
        }
    
        return $parsed;
    }
    



    

    /**
     * Get video details + subtitles parsed + chat messages
     */
    public function getVideoById(int $videoId, bool $isAdmin = false, ?int $authId = null): ?array
    {
        $model = new VideoModel();
        $video = $model->getVideoById($videoId, $isAdmin, $authId);

        if (!$video) {
            return null;
        }

        // Get original subtitle content
        if (!empty($video['srt_original'])) {
            $content = $this->fetchSrtContent($video['srt_original']);
            $video['srt_original_parsed'] = $content ? $this->parseSrt($content) : [];
        }

        // Get translated subtitle content
        if (!empty($video['srt_translated'])) {
            $content = $this->fetchSrtContent($video['srt_translated']);
            $video['srt_translated_parsed'] = $content ? $this->parseSrt($content) : [];
        }


        return $video;
    }
    





    
    
    
    /**
     * Update video information in the database
     */
    public function updateVideoInfo(int $videoId, array $data): bool
    {
        $model = new VideoModel();
    
        // Clean the data (remove prefix from any value)
        $cleanData = $this->removeAwsPrefixesFromArray($data);
    
        return $model->updateVideoInfo($videoId, $cleanData);
    }
    
    /**
     * Update only video meta information
     */
    public function updateVideoInfoMeta(int $videoId, array $metaData): bool
    {
        $model = new VideoModel();
    
        // Clean the data (remove prefix from any value)
        $cleanMeta = $this->removeAwsPrefixesFromArray($metaData);
    
        return $model->updateVideoInfoMeta($videoId, $cleanMeta);
    }
    
    /**
     * Helper: Remove AWS prefix from all values (recursive)
     */
    private function removeAwsPrefixesFromArray(array $data): array
    {
        $awsS3BaseUrl = env('AWS_S3_BASE_URL');
    
        if (!$awsS3BaseUrl) {
            return $data;
        }
    
        $cleaned = [];
    
        foreach ($data as $key => $value) {
            if (is_array($value)) {
                $cleaned[$key] = $this->removeAwsPrefixesFromArray($value);
            } elseif (is_string($value) && str_starts_with($value, $awsS3BaseUrl)) {
                $cleaned[$key] = str_replace($awsS3BaseUrl, '', $value);
            } else {
                $cleaned[$key] = $value;
            }
        }
    
        return $cleaned;
    }







    


    public function uploadFinalFiles(int $videoId, array $files = [], ?array $coverImages = null): void
    {
        $utilitiesService = new UtilitiesService();
        $videoModel       = new VideoModel();
    
        // Get video and setup target directory
        $video        = $videoModel->getVideoById($videoId, true);
        $uniqueFolder = $video['meta']['unique_folder'];
        $directory    = "ekteb2/{$uniqueFolder}";
    
        $metaUpdates = [];
    
        // Define expected single files (key => suffix, mime)
        $expectedFiles = [
            'final_video'  => ['suffix' => 'final.mp4',  'mime' => 'video/mp4'],
            'tiktok_video' => ['suffix' => 'tiktok.mp4', 'mime' => 'video/mp4'],
            'srt_file'     => ['suffix' => 'srt.srt',    'mime' => 'text/srt'],
            'pr_file'      => ['suffix' => 'pr.pr',      'mime' => 'application/pr'],
            'ps_file'      => ['suffix' => 'ps.psd',     'mime' => 'image/psd'],
        ];
    
        // Handle each expected single file
        foreach ($expectedFiles as $key => $def) {
            $file = $files[$key] ?? null;
    
            if ($file instanceof UploadedFile) {
                $fileName = time() . '_' . $def['suffix'];
                $s3Path   = $utilitiesService->uploadToS3(
                    $file->get(),
                    $directory,
                    $fileName,
                    $def['mime'],
                    false
                );
    
                $metaUpdates[$key] = $s3Path;
            } else {
                $metaUpdates[$key] = $video['meta'][$key] ?? '';
            }
        }
    
        // Handle multiple cover images
        if ($coverImages && is_array($coverImages)) {
            $finalCovers = $video['meta']['final_covers'] ?? [];
    
            foreach ($coverImages as $coverImage) {
                if ($coverImage instanceof UploadedFile) {
                    $fileName = time() . '_' . uniqid() . '_cover.' . $coverImage->getClientOriginalExtension();
    
                    $s3Path = $utilitiesService->uploadToS3(
                        $coverImage->getRealPath(),
                        $directory,
                        $fileName,
                        $coverImage->getMimeType(),
                        true
                    );
    
                    if ($s3Path) {
                        $finalCovers[] = $s3Path;
    
                        // Set first uploaded cover as selected if none exists
                        $finalCovers['selected'] = $finalCovers['selected'] ?? $s3Path;
                    }
                }
            }
    
            $metaUpdates['final_covers'] = $finalCovers;
        }
    
        // Save updates to DB
        $this->updateVideoInfoMeta($videoId, $metaUpdates);
    }
    

























    /**
     * 
     * Convert parsed SRT array back to SRT string for future use
     *
     * @param array $subtitles Array of subtitles like:
     * [
     *   ['id' => 1, 'startTime' => '00:00:00,000', 'endTime' => '00:00:02,000', 'text' => 'Hello world'],
     *   ['id' => 2, 'startTime' => '00:00:02,500', 'endTime' => '00:00:04,000', 'text' => 'Subtitle text']
     * ]
     *
     * @return string SRT formatted text
     */
    public function serializeSrt(array $subtitles): string
    {
        $output = [];

        foreach ($subtitles as $subtitle) {
            $output[] = $subtitle['id'];
            $output[] = $subtitle['startTime'] . ' --> ' . $subtitle['endTime'];
            $output[] = $subtitle['text'];
            $output[] = ''; // empty line between blocks
        }

        return implode("\n", $output);
    }




    /**
     * Update a single subtitle file (original or translated)
     * WE USE IT IN : FOR RESULTS PAGE IN public function replaceSubtitleFile in VideoController.php
     *
     * @param int $videoId The video ID
     * @param string $fileType Either 'original' or 'translated'
     * @param string $fileContent The content of the SRT file
     * @return bool Success status
     */
    public function replaceSubtitleFile(int $videoId, string $fileType, string $fileContent): bool
    {
        try {
            
            $utilitiesService = new UtilitiesService();
            $videoModel = new VideoModel();
            $video = $videoModel->getVideoById($videoId, true);
            
            // Parse meta data to get unique_folder
            $uniqueFolder = $video['meta']['unique_folder'];
            $directory    = 'ekteb2/' . $uniqueFolder;
            $filename = $videoId . '_' . $fileType . '_' . time() . '.srt';
            
            // Upload to S3
            $s3Path = $utilitiesService->uploadToS3(
                $fileContent, 
                $directory, 
                $filename, 
                'text/plain', 
                false // Content is passed directly, not a file path
            );
    
            $videoModel->updateVideoInfo($videoId, $fileType === 'original' ? ['srt_original' => $s3Path] : ['srt_translated' => $s3Path]);
            
              
            return true;
            
        } catch (\Exception $e) {
            Log::error('Error updating subtitle file: ' . $e->getMessage());
            return false;
        }
    }










    // WE USE THIS FUNCTION TO SERIALIZE THE SRT FILES AND UPLOAD THEM TO S3
    // WE USE IT IN : FOR RESULTS PAGE IN public function updateVideoInfo in VideoController.php
    public function updateSubtitles(int $videoId, array $originalSubtitles, array $translatedSubtitles): bool
    {
        try {
            $utilitiesService = new UtilitiesService();
            $videoModel       = new VideoModel();
            $video            = $videoModel->getVideoById($videoId, true);
    
            $uniqueFolder = $video['meta']['unique_folder'];
            $directory    = "ekteb2/{$uniqueFolder}";
    
            // Prepare subtitles data
            $subtitlesData = [
                'srt_original'   => $originalSubtitles,
                'srt_translated' => $translatedSubtitles,
            ];
    
            foreach ($subtitlesData as $column => $subtitles) {
                if (empty($subtitles)) {
                    continue;
                }
    
                // Serialize to SRT format
                $srtContent = $this->serializeSrt($subtitles);
    
                // Create file name based on type
                $type     = str_replace('srt_', '', $column); // "original" or "translated"
                $fileName = "{$videoId}_{$type}_" . time() . ".srt";
    
                // Upload to S3
                $s3Path = $utilitiesService->uploadToS3(
                    $srtContent,
                    $directory,
                    $fileName,
                    'text/plain',
                    false
                );
    
                // Update DB
                $videoModel->updateVideoInfo($videoId, [$column => $s3Path]);
            }
    
            return true;
        } catch (\Exception $e) {
            Log::error('Error updating subtitles: ' . $e->getMessage());
            return false;
        }
    }
    








    

    


    /// send to montage api
    public function sendToMontageApi($videoId){
        try{

            // 1- get active servers
            $videoModel = new VideoModel();
            $servers = $videoModel->getActiveServers();
            if (count($servers) < 1) {
                throw new \Exception('No available servers');
            }

            $firstServer = $servers[0];
            $serverIp = $firstServer->server_ip;
            Log::info("VideoId $videoId: Starting Process Using server: $serverIp");

            // 2- get video information by id
            $video = $videoModel->getVideoById($videoId, true);

            // project basic params
            $project_id = $video['id'];
            $speakersCount = $videoModel->getSpeakersCount($video['meta'] ?? []);
            $client_type = $speakersCount === 0
                ? $video['platform_name'] . '_nospeakers'
                : $video['platform_name'] . '_' . $speakersCount;

            $main_title   = $video['meta']['main_title'] ?? ' ';
            $title        = $video['meta']['title'] ?? ' ';
            $subtitle     = $video['meta']['title'] ?? ' ';
            $cover_title  = $video['meta']['cover_title'] ?? ' ';
            $date         = $video['date'] ?? date('Y-m-d');
            $location     = $video['location'] ?? ' ';
            $source       = $video['source'] ?? ' ';

            Log::info("VideoId $videoId: Project params - project_id: $project_id, client_type: $client_type, main_title: $main_title, title: $title, subtitle: $subtitle, cover_title: $cover_title, date: $date, location: $location, source: $source");

            // Initialize speakers data with empty values
            $name1 = $name2 = $name3 = '';
            $position1 = $position2 = $position3 = '';
            $speaker1 = $speaker2 = $speaker3 = '';
            $speaker_time1 = $speaker_time2 = $speaker_time3 = '';
            
            // Only get values if they exist
            if (isset($video['meta']['speakers']['name1'])) $name1 = $video['meta']['speakers']['name1'];
            if (isset($video['meta']['speakers']['position1'])) $position1 = $video['meta']['speakers']['position1'];
            if (isset($video['meta']['speakers']['speaker1'])) $speaker1 = $video['meta']['speakers']['speaker1'];
            if (isset($video['meta']['speakers']['speaker_time1'])) $speaker_time1 = $video['meta']['speakers']['speaker_time1'];
            
            if (isset($video['meta']['speakers']['name2'])) $name2 = $video['meta']['speakers']['name2'];
            if (isset($video['meta']['speakers']['position2'])) $position2 = $video['meta']['speakers']['position2'];
            if (isset($video['meta']['speakers']['speaker2'])) $speaker2 = $video['meta']['speakers']['speaker2'];
            if (isset($video['meta']['speakers']['speaker_time2'])) $speaker_time2 = $video['meta']['speakers']['speaker_time2'];
            
            if (isset($video['meta']['speakers']['name3'])) $name3 = $video['meta']['speakers']['name3'];
            if (isset($video['meta']['speakers']['position3'])) $position3 = $video['meta']['speakers']['position3'];
            if (isset($video['meta']['speakers']['speaker3'])) $speaker3 = $video['meta']['speakers']['speaker3'];
            if (isset($video['meta']['speakers']['speaker_time3'])) $speaker_time3 = $video['meta']['speakers']['speaker_time3'];






            // cover params
            $cover_image_url = $video['meta']['cover_image_url'] ?? ' ';
            $cover_image = $video['meta']['cover_image'] ?? ' ';

            // download video to temp file (required by API)
            $tempVideoPath = storage_path("app/tmp_video_{$videoId}.mp4");
            file_put_contents($tempVideoPath, file_get_contents($video['cutted_url']));

            Log::info("VideoId $videoId: Downloaded video to temp file: $tempVideoPath");

            // prepare POST fields
            // Prepare base POST fields
            $postFields = [
                'project_id'      => $project_id,
                'client_type'     => $client_type,
                'main_title'      => $main_title,
                'subtitle'        => $subtitle,
                'title'           => $title,
                'date'            => $date,
                'location'        => $location,
                'source'          => $source,
                'cover_title'     => $cover_title,
                'cover_image_url' => $cover_image_url,
                'cover_image'     => $cover_image,
                
                // files
                'video'    => new \CURLFile($tempVideoPath, 'video/mp4', basename($tempVideoPath)),

                // send subtitles as link only
                'srt_path' => $video['srt_translated'] ?? '',
            ];
            
            // Add speakers only if they have values
            if (!empty($name1)) $postFields['name1'] = $name1;
            if (!empty($position1)) $postFields['position1'] = $position1;
            if (!empty($speaker1)) $postFields['speaker1'] = $speaker1;
            if (!empty($speaker_time1)) $postFields['speaker_time1'] = $speaker_time1;
            
            if (!empty($name2)) $postFields['name2'] = $name2;
            if (!empty($position2)) $postFields['position2'] = $position2;
            if (!empty($speaker2)) $postFields['speaker2'] = $speaker2;
            if (!empty($speaker_time2)) $postFields['speaker_time2'] = $speaker_time2;
            
            if (!empty($name3)) $postFields['name3'] = $name3;
            if (!empty($position3)) $postFields['position3'] = $position3;
            if (!empty($speaker3)) $postFields['speaker3'] = $speaker3;
            if (!empty($speaker_time3)) $postFields['speaker_time3'] = $speaker_time3;

            Log::info("VideoId $videoId: POST fields prepared: " . json_encode(array_keys($postFields)));


            $curl = curl_init();
            curl_setopt($curl, CURLOPT_URL, $serverIp);
            curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($curl, CURLOPT_POST, true);
            curl_setopt($curl, CURLOPT_HTTPHEADER, ['Expect:', 'Connection: close']);
            curl_setopt($curl, CURLOPT_TIMEOUT, 3600);
            curl_setopt($curl, CURLOPT_POSTFIELDS, $postFields);

            $response = curl_exec($curl);
            $responseCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);

            Log::info("VideoId $videoId: CURL response code: $responseCode");
            Log::info("VideoId $videoId: CURL response: $response");


            curl_close($curl);
            if ($responseCode !== 200) {
                throw new \Exception("Montage API Error: $responseCode $response");
            }

            $data = json_decode($response, true);
            if (!is_array($data)) {
                throw new \Exception('Invalid JSON response from montage server');
            }

            // update meta
            $metaUpdates = [];
            if (!empty($data['output_video'])) $metaUpdates['final_video'] = $data['output_video'];
            if (!empty($data['output_project'])) $metaUpdates['pr_file'] = $data['output_project'];
            if (!empty($data['message'])) $metaUpdates['montage_message'] = $data['message'];
            if (!empty($data['cover_files']) && is_array($data['cover_files'])) {
                foreach ($data['cover_files'] as $i => $cover) {
                    if (!empty($cover['path'])) {
                        $metaUpdates['final_covers_' . ($i+1)] = $cover['path'];
                    }
                }
            }

            $videoModel->updateVideoInfo($videoId, ['status' => 7]);
            Log::info("VideoId $videoId: Updating meta: " . json_encode($metaUpdates));

            $videoModel->updateVideoInfo($videoId, ['metaUpdates' => $metaUpdates]);
            Log::info("VideoId $videoId: Meta updates: " . json_encode($metaUpdates));


            
            
        } catch (\Exception $e) {
            \Log::error('SendToMontage: Exception: ' . $e->getMessage());
            throw $e;
        }
        finally{
            if (file_exists($tempVideoPath)) {
                unlink($tempVideoPath);
            }
        }
    }




    





    
    /**
     * Download a subtitle file from S3
     * 
     *
     * @param string $fileUrl The S3 URL of the file to download
     * @param string $fileName The name for the downloaded file
     * @return array Response array with status and data
     */
    public function downloadSubtitleFile(string $fileUrl, string $fileName): array
    {
        try {
            // Attempt to fetch the file content
            $fileContent = $this->fetchSrtContent($fileUrl);
            
            if (!$fileContent) {
                Log::error('Failed to fetch subtitle file content', ['url' => $fileUrl]);
                return [
                    'status' => false,
                    'message' => 'Failed to fetch file content'
                ];
            }
            
            return [
                'status' => true,
                'content' => $fileContent,
                'fileName' => $fileName,
                'mimeType' => 'text/plain'
            ];
            
        } catch (\Exception $e) {
            Log::error('Error downloading subtitle file: ' . $e->getMessage());
            return [
                'status' => false,
                'message' => 'Error downloading file: ' . $e->getMessage()
            ];
        }
    }


}
