<?php

namespace App\Services;

use GuzzleHttp\Client;
use App\Models\VideoModel;
use Aws\S3\S3Client;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;





class UtilitiesService
{



    private S3Client $s3Client;
    private string $bucket;
    private string $region;

    public function __construct()
    {
        $this->bucket = env('AWS_BUCKET');
        $this->region = env('AWS_DEFAULT_REGION', 'us-east-1');
        
        $this->s3Client = new S3Client([
            'version'     => 'latest',
            'region'      => $this->region,
            'credentials' => [
                'key'    => env('AWS_ACCESS_KEY_ID'),
                'secret' => env('AWS_SECRET_ACCESS_KEY'),
            ],
        ]);
    }
    /**
     * Upload a file from the server to AWS S3
     * WE USE IT IN : FOR UPLOADING FILES TO S3 IN public function addCover in VideoController.php
     * WE USE IT IN : FOR UPLOADING FILES TO S3 IN public function handle in ProcessProjectTranscription.php
     * WE USE IT IN : FOR UPLOADING FILES TO S3 IN public function downloadThenUploadToS3 in UtilitiesService.php   
     * WE USE IT IN : FOR UPLOADING FILES TO S3 IN public function uploadFilesToS3 in UtilitiesService.php   
     * WE USE IT IN : FOR UPLOADING FILES TO S3 IN public function cutVideo in UtilitiesService.php
     * WE USE IT IN : FOR UPLOADING FILES TO S3 IN public function generateAndUploadScreenshots in VideoService.php
     * WE USE IT IN : FOR UPLOADING FILES TO S3 IN public function replaceSubtitleFile in VideoService.php
     * WE USE IT IN : FOR UPLOADING FILES TO S3 IN public function updateSubtitles in VideoService.php
     * @param string $content Path to file on server or file content
     * @param string $directory Directory in S3 bucket (without leading/trailing slashes)
     * @param string $filename Filename to use in S3
     * @param string $contentType MIME type of the file (optional)
     * @param bool $isFilePath If true, $content is a file path. If false, it's file content
     * @return string|null Public URL of uploaded file
     */
    public function uploadToS3(string $content, string $directory, string $filename, string $contentType = 'application/octet-stream', bool $isFilePath = true): ?string
    {
        try {
            $s3Key = trim($directory, '/') . '/' . $filename;
            
            \Log::debug('DEBUG_UPLOAD: Uploading to S3', [
                'content' => $isFilePath ? $content : '[content string]',
                'directory' => $directory,
                'filename' => $filename,
                'content_type' => $contentType,
                'is_file_path' => $isFilePath,
                's3_key' => $s3Key,
                'content_exists' => $isFilePath ? file_exists($content) : !empty($content)
            ]);
            
            // If it's a file path, check if file exists
            if ($isFilePath && !file_exists($content)) {
                \Log::error('DEBUG_UPLOAD: File does not exist', ['path' => $content]);
                return null;
            }
            
            $params = [
                'Bucket'      => $this->bucket,
                'Key'         => $s3Key,
                'ContentType' => $contentType,
                'ACL'         => 'public-read',
            ];
            
            // Set the Body parameter based on whether it's a file path or content
            if ($isFilePath) {
                $params['Body'] = fopen($content, 'r');
            } else {
                $params['Body'] = $content;
            }
            
            $this->s3Client->putObject($params);
            
            \Log::debug('DEBUG_UPLOAD: S3 upload successful', [
                's3_key' => $s3Key,
                'url' => $s3Key
            ]);
            
            return $s3Key;
            
        } catch (\Exception $e) {
            \Log::error('Error uploading to S3', [
                'message' => $e->getMessage(),
                'content' => $isFilePath ? $content : '[content string]',
                'is_file_path' => $isFilePath,
                's3_key' => $s3Key,
                'trace' => $e->getTraceAsString()
            ]);
            return null;
        }
    }
    
    /**
     * Download file from SMD Wisdar API then upload to AWS S3
     */
    public function downloadThenUploadToS3(string $url, string $directory, string $filename): ?array
    {
        $tempFile = null;
        
        try {
            // Create a temporary file
            $tempFile = tempnam(sys_get_temp_dir(), 'video_');
            
            // Get file metadata and URL from SMD Wisdar API
            $client = new Client();
            $downloadApiUrl = "http://smd.wisdar.net/downloads?url=" . urlencode($url);
            $response = $client->get($downloadApiUrl);
            $jsonData = json_decode($response->getBody()->getContents(), true);
            
            if (!$jsonData || !isset($jsonData['file'])) {
                throw new \Exception('Invalid response from SMD Wisdar API');
            }
            
            $actualFileUrl = $jsonData['file'];
            $title = $jsonData['title'] ?? null;
            $description = $jsonData['description'] ?? null;
            
            // Download the actual video file
            $client->get($actualFileUrl, [
                'sink' => $tempFile,
                'timeout' => 600, // 10 minutes
                'connect_timeout' => 30
            ]);
            
            // Get MIME type of the file
            $finfo = new \finfo(FILEINFO_MIME_TYPE);
            $contentType = $finfo->file($tempFile) ?: 'application/octet-stream';
            
            // Upload to S3
            $uploadedUrl = $this->uploadToS3($tempFile, $directory, $filename, $contentType, true);
            
            // Clean up the temporary file
            unlink($tempFile);
            
            if (!$uploadedUrl) {
                throw new \Exception('Failed to upload to S3');
            }
            
            return [
                'url' => $uploadedUrl,
                'title' => $title,
                'description' => $description
            ];
            
        } catch (\Exception $e) {
            // Clean up temp file if it exists
            if ($tempFile && file_exists($tempFile)) {
                unlink($tempFile);
            }
            
            \Log::error('Error in downloadThenUploadToS3', [
                'url' => $url,
                'message' => $e->getMessage()
            ]);
            
            return null;
        }
    }








    

    /**
     * Pad a number with leading zeros to ensure it's always 2 digits
     * example: 5 -> 05
     * example: 12 -> 12
     * example: 1 -> 01
     */
    private function pad2(int $number): string
    {
        return str_pad((string) $number, 2, '0', STR_PAD_LEFT);
    }
    
    /**
     * Format time to ensure it's always in the format hh:mm:ss
     * example: 5 -> 00:00:05
     * example: 12 -> 00:00:12
     * example: 90 -> 00:01:30
     * example: 120 -> 00:02:00
     */
    private function formatDuration(string $duration): string
    {
        // If empty or error, return default duration
        if (empty($duration) || $duration === 'Duration not found.') {
            return '01:00:00';
        }
        
        // Split by colon
        $parts = explode(':', $duration);
        
        // Format based on the number of parts
        if (count($parts) === 3) {
            // Already hh:mm:ss format, just ensure padding
            return $this->pad2((int) $parts[0]) . ':' . 
                   $this->pad2((int) $parts[1]) . ':' . 
                   $this->pad2((int) $parts[2]);
        } elseif (count($parts) === 2) {
            // mm:ss format, convert to hh:mm:ss
            return '00:' . 
                   $this->pad2((int) $parts[0]) . ':' . 
                   $this->pad2((int) $parts[1]);
        } elseif (count($parts) === 1) {
            // Just seconds, convert to hh:mm:ss
            return '00:00:' . $this->pad2((int) $parts[0]);
        }
        
        // Default if something unexpected happens
        return '01:00:00';
    }
    
    /**
     * Fetch video duration from SMD Wisdar API
     *  YES
     */
    public function fetchVideoDuration(string $url): array
    {
        if (empty($url)) {
            return ['error' => 'URL is required', 'status' => 400];
        }

        $ch = curl_init(); // Initialize curl
        $apiUrl = "http://smd.wisdar.net/duration?url=" . urlencode($url);
        
        curl_setopt($ch, CURLOPT_URL, $apiUrl);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 20); // Connection timeout
        curl_setopt($ch, CURLOPT_TIMEOUT, 600); // Total timeout
        
        $response = curl_exec($ch); // Execute request
        
        if(curl_errno($ch)) {
            $error = curl_error($ch);
            $errorCode = curl_errno($ch);
            curl_close($ch);
            
            if ($errorCode == CURLE_OPERATION_TIMEDOUT) { // Timeout error
                return [
                    'error' => 'The request to the video service timed out. Please try again later or with a different video.', 
                    'status' => 504
                ];
            }
            return ['error' => $error, 'status' => 500];
        }
        
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        if ($httpCode !== 200) { // Not successful
            return ['error' => 'Failed to fetch video duration', 'status' => $httpCode];
        }
        
        $data = json_decode($response, true); // Decode response
        
        if (!$data || !isset($data['len'])) { // Invalid format
            return ['error' => 'Invalid response format', 'status' => 500];
        }
        
        // Format the duration to ensure it's always hh:mm:ss
        $data['len'] = $this->formatDuration($data['len']);
        
        return $data;
    }










    /**
     * Call external transcribe API using the cutted video URL and language codes.
     * Returns the decoded JSON array on success or null on error.
     */
    public function callTranscribeApi(string $cuttedUrl, string $sourceLanguage, string $targetLanguage): ?array
    {
        $apiUrl = 'http://smd.wisdar.net/transcribe';
        try {
            $client = new Client();
            $response = $client->post($apiUrl, [
                'multipart' => [
                    [
                        'name' => 'url',
                        'contents' => $cuttedUrl,
                    ],
                    [
                        'name' => 'source_language',
                        'contents' => $sourceLanguage,
                    ],
                    [
                        'name' => 'target_language',
                        'contents' => $targetLanguage,
                    ],
                ],
                'timeout' => 3000, // 50 minutes
                'connect_timeout' => 30,
            ]);

            $status = $response->getStatusCode();
            $body = (string) $response->getBody();


            if ($status !== 200) {
                \Log::error('callTranscribeApiWithUrl: non-200 status', [
                    'status' => $status,
                    'body' => $body,
                ]);
                $model = new VideoModel();
                $model->updateVideoInfo($projectId, ['status' => 30]);
                return null;
            }

            $json = json_decode($body, true);
            if (!is_array($json)) {
                \Log::error('callTranscribeApiWithUrl: invalid JSON');
                return null;
            }
            return $json;
        } catch (\Throwable $e) {
            \Log::error('callTranscribeApiWithUrl: exception', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return null;
        }
    }









    /**
     * Upload multiple files to S3 
     *  WE USE IT IN : FOR CREATE PROCESS IN  public function store in VideoController.php TO UPLOAD GROUPS OF FILES  
     * @param array $files Array of UploadedFile objects
     * @param string $folderName Unique folder name for storing files
     * @return array Array of uploaded URLs
     */
    public function uploadFilesToS3(array $files, string $folderName): array
    {
        $uploadedUrls = [];
        $directory = 'ekteb2/' . $folderName;
        
        \Log::debug('DEBUG_UPLOAD: Starting uploadFilesToS3', [
            'folder_name' => $folderName,
            'files_count' => count($files),
            'directory' => $directory
        ]);
        
        foreach ($files as $file) {
            if (!$file instanceof UploadedFile) {
                \Log::debug('DEBUG_UPLOAD: Skipping non-UploadedFile item', [
                    'item_type' => gettype($file)
                ]);
                continue;
            }
            
            \Log::debug('DEBUG_UPLOAD: Processing file', [
                'filename' => $file->getClientOriginalName(),
                'size' => $file->getSize(),
                'mime' => $file->getMimeType(),
                'error' => $file->getError(),
                'has_file' => $file->isFile(),
                'real_path' => $file->getRealPath()
            ]);
            
            // Generate filename with timestamp only
            $extension = pathinfo($file->getClientOriginalName(), PATHINFO_EXTENSION);
            $filename = time() . '_' . uniqid() . '.' . $extension;
            $s3Key = $directory . '/' . $filename;
            
            // Upload file to S3 using the main method
            $uploadedUrl = $this->uploadToS3(
                $file->getRealPath(),
                pathinfo($s3Key, PATHINFO_DIRNAME),
                pathinfo($s3Key, PATHINFO_BASENAME),
                $file->getMimeType() ?: 'application/octet-stream',
                true
            );
            
            \Log::debug('DEBUG_UPLOAD: Upload attempt result', [
                'success' => !empty($uploadedUrl),
                'url' => $uploadedUrl
            ]);
            
            if ($uploadedUrl) {
                $uploadedUrls[] = $uploadedUrl;
            }
        }
        
        return $uploadedUrls;
    }

    /**
     * Cut a video file using ffmpeg with specified start time and duration
     *
     * @param string $videoUrl URL of the source video
     * @param string $startTime Start time in HH:MM:SS format
     * @param string $endTime End time in HH:MM:SS format
     * @param string $directory Directory in S3 bucket to upload cut video
     * @return array|null Array with keys 'url' (string), 'tempFile' (string), 'directory' (string), 'filename' (string) or null on error
     */
    public function cutVideo(string $videoUrl, string $startTime, string $endTime, string $directory): ?array
    {
        try {
            // Create temporary files for input and output
            $tempInputFile = tempnam(sys_get_temp_dir(), 'ffinp_');
            $tempOutputFile = tempnam(sys_get_temp_dir(), 'ffout_');
            $tempOutputFileMp4 = $tempOutputFile . '.mp4';
            
            // Download the video from the source URL
            $client = new Client();
            $client->get($videoUrl, [
                'sink' => $tempInputFile,
                'timeout' => 1800,
                'connect_timeout' => 30,
                'http_errors' => true,
            ]);
            
            // Format start and end times to ensure they're in hh:mm:ss format
            $formattedStartTime = $this->formatDuration($startTime);
            $formattedEndTime = $this->formatDuration($endTime);
            
            // Calculate duration from start and end times
            // Parse start time to seconds - formatDuration guarantees hh:mm:ss format
            $startSeconds = 0.0;
            $parts = explode(':', $formattedStartTime);
            [$hh, $mm, $ss] = $parts;
            $startSeconds = (int) $hh * 3600 + (int) $mm * 60 + (float) $ss;
            
            // Parse end time to seconds - formatDuration guarantees hh:mm:ss format
            $endSeconds = 0.0;
            $parts = explode(':', $formattedEndTime);
            [$hh, $mm, $ss] = $parts;
            $endSeconds = (int) $hh * 3600 + (int) $mm * 60 + (float) $ss;
            
            $durationSec = $endSeconds - $startSeconds;
            
           
            // Prepare ffmpeg command
            $escapedInput = escapeshellarg($tempInputFile);
            $escapedOutput = escapeshellarg($tempOutputFileMp4);
            $escapedStart = escapeshellarg($formattedStartTime);
            $escapedDuration = escapeshellarg((string)$durationSec);
            $cmd = "ffmpeg -y -ss {$escapedStart} -i {$escapedInput} -t {$escapedDuration} -c:v copy -c:a copy -movflags +faststart -f mp4 {$escapedOutput} 2>&1";
            
            // Run ffmpeg
            $output = [];
            $returnVar = 0;
            exec($cmd, $output, $returnVar);
            $joinedOutput = implode("\n", $output);
            
            if ($returnVar !== 0 || !file_exists($tempOutputFileMp4) || filesize($tempOutputFileMp4) === 0) {
                throw new \Exception('FFmpeg error: ' . $joinedOutput);
            }
            
            // Generate filename for S3
            $cutFilename = time() . '_' . uniqid() . '_cutted.mp4';
            
            // Upload the cut video to S3
            $uploadedUrl = $this->uploadToS3($tempOutputFileMp4, $directory, $cutFilename);
            
            if ($uploadedUrl === null) {
                throw new \Exception('Failed to upload cut video to S3');
            }
            
            return [
                'url' => $uploadedUrl,
                'tempFile' => $tempOutputFileMp4,
                'directory' => $directory,
                'filename' => $cutFilename,
                'tempInputFile' => $tempInputFile, 
                'tempOutputFile' => $tempOutputFile
            ];
            
        } catch (\Exception $e) {
            \Log::error('Error cutting video', [
                'video_url' => $videoUrl,
                'start_time' => $startTime,
                'end_time' => $endTime,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            // Clean up temporary files if they exist
            if (isset($tempInputFile) && file_exists($tempInputFile)) {
                @unlink($tempInputFile);
            }
            
            if (isset($tempOutputFileMp4) && file_exists($tempOutputFileMp4)) {
                @unlink($tempOutputFileMp4);
            }
            
            if (isset($tempOutputFile) && file_exists($tempOutputFile)) {
                @unlink($tempOutputFile);
            }
            
            return null;
        }
    }
    
    /**
     * Generate and upload screenshots from a video file
     * 
     * @param string $videoFilePath Path to the video file
     * @param string $directory Directory in S3 bucket to upload screenshots
     * @param int $count Number of screenshots to generate (default 5)
     * @return array|null Array of screenshot URLs or null on error
     */
    public function generateAndUploadScreenshots(string $videoFilePath, string $directory, int $count = 5): ?array
    {
        try {
            // Create temporary directory for screenshots
            $tempDir = sys_get_temp_dir() . '/' . uniqid('screenshots_');
            if (!file_exists($tempDir)) {
                mkdir($tempDir, 0777, true);
            }

            $fullVideoFilePath = $videoFilePath;
            
            // Get video duration using ffmpeg
            $durationCmd = "ffmpeg -i " . escapeshellarg($fullVideoFilePath) . " 2>&1 | grep 'Duration' | cut -d ' ' -f 4 | sed s/,//";
            $durationOutput = shell_exec($durationCmd);
            $durationParts = explode(':', trim($durationOutput));
            
            if (count($durationParts) !== 3) {
                throw new \Exception('Could not determine video duration');
            }
            
            // Calculate duration in seconds
            $durationSeconds = (float)$durationParts[0] * 3600 + (float)$durationParts[1] * 60 + (float)$durationParts[2];
            
            if ($durationSeconds <= 0) {
                throw new \Exception('Invalid video duration');
            }
            
            // Generate random timestamps for screenshots
            $timestamps = [];
            for ($i = 0; $i < $count; $i++) {
                // Make sure we get a good distribution of screenshots throughout the video
                // Use 5-95% of the duration to avoid black frames at beginning/end
                $segment = $durationSeconds * 0.9 / $count;
                $minTime = $durationSeconds * 0.05 + $segment * $i;
                $maxTime = $minTime + $segment;
                $timestamps[] = mt_rand($minTime * 100, $maxTime * 100) / 100; // Random time within segment with 2 decimal precision
            }
            
            // Generate screenshots
            $screenshotPaths = [];
            $screenshotUrls = [];
            
            foreach ($timestamps as $index => $timestamp) {
                $outputFile = $tempDir . '/screenshot_' . ($index + 1) . '.jpg';
                $screenshotPaths[$index + 1] = $outputFile;
                
                // Format timestamp as HH:MM:SS
                $hours = floor($timestamp / 3600);
                $minutes = floor(($timestamp % 3600) / 60);
                $seconds = $timestamp % 60;
                $formattedTime = sprintf("%02d:%02d:%05.2f", $hours, $minutes, $seconds);
                
                // Execute ffmpeg to take screenshot
                $cmd = "ffmpeg -ss " . escapeshellarg($formattedTime) . " -i " . escapeshellarg($fullVideoFilePath) . " -vframes 1 -q:v 2 " . escapeshellarg($outputFile) . " 2>&1";
                exec($cmd, $output, $returnCode);
                
                if ($returnCode !== 0 || !file_exists($outputFile)) {
                    throw new \Exception('Failed to generate screenshot ' . ($index + 1));
                }
            }
            
            // Upload screenshots to S3
            foreach ($screenshotPaths as $index => $path) {
                $filename = 'cover' . $index . '.jpg';
                $url = $this->uploadToS3($path, $directory, $filename, 'image/jpeg');
                
                if ($url === null) {
                    throw new \Exception('Failed to upload screenshot ' . $index);
                }
                
                $screenshotUrls[$index] = $url;
            }
            
            // Clean up temporary files
            foreach ($screenshotPaths as $path) {
                if (file_exists($path)) {
                    unlink($path);
                }
            }
            rmdir($tempDir);
            
            // Return screenshot URLs with the first one as selected
            return [
                'selected' => $screenshotUrls[1],
                '1' => $screenshotUrls[1],
                '2' => $screenshotUrls[2],
                '3' => $screenshotUrls[3],
                '4' => $screenshotUrls[4],
                '5' => $screenshotUrls[5]
            ];
            
        } catch (\Exception $e) {
            \Log::error('Error generating and uploading screenshots', [
                'message' => $e->getMessage(),
                'video_path' => $fullVideoFilePath,
                'trace' => $e->getTraceAsString()
            ]);
            
            // Clean up any temporary files that might exist
            if (isset($tempDir) && file_exists($tempDir)) {
                foreach (glob($tempDir . '/*') as $file) {
                    unlink($file);
                }
                rmdir($tempDir);
            }
            
            return null;
        }
    }




    /**
     * Call OpenAI API to convert date format
     *
     * @param string $currentDate The current date to convert
     * @param string $targetFormat The target date format
     * @return string|null The formatted date or null on error
     */
    public function callOpenAI(string $currentDate, string $targetFormat): ?string
    {
        try {
            $apiKey = env('OPEN_AI_KEY');
            if (!$apiKey) {
                \Log::error('OpenAI AI key not found in environment variables');
                return null;
            }

            $client = new Client();
            $response = $client->post('https://api.openai.com/v1/chat/completions', [
                'headers' => [
                    'Authorization' => 'Bearer ' . $apiKey,
                    'Content-Type' => 'application/json',
                ],
                'json' => [
                    'model' => 'gpt-3.5-turbo',
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => 'You are a date formatting assistant. Convert dates to the specified format. Only return the formatted date, nothing else.'
                        ],
                        [
                            'role' => 'user',
                            'content' => "Convert this date: {$currentDate} to this format: {$targetFormat}. Only return the formatted date."
                        ]
                    ],
                    'temperature' => 0,
                    'max_tokens' => 50
                ],
                'timeout' => 30,
            ]);

            $result = json_decode($response->getBody()->getContents(), true);
            
            if (isset($result['choices'][0]['message']['content'])) {
                $formattedDate = trim($result['choices'][0]['message']['content']);
                \Log::info('OpenAI date formatting successful', [
                    'original_date' => $currentDate,
                    'target_format' => $targetFormat,
                    'formatted_date' => $formattedDate
                ]);
                return $formattedDate;
            }

            \Log::error('OpenAI response missing expected content', ['response' => $result]);
            return null;

        } catch (\Exception $e) {
            \Log::error('Error calling OpenAI API', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return null;
        }
    }

    /**
     * Crop a video using ffmpeg with specified coordinates and dimensions
     *
     * @param string $videoPath Path or URL of the source video
     * @param int $x X coordinate of crop area
     * @param int $y Y coordinate of crop area
     * @param int $width Width of crop area
     * @param int $height Height of crop area
     * @param int $videoWidth Original video width
     * @param int $videoHeight Original video height
     * @return array|null Array with keys 'path' (string), 'success' (bool) or null on error
     */
    public function cropVideo(string $videoPath, int $x, int $y, int $width, int $height, int $videoWidth, int $videoHeight): ?array
    {
        try {

            $isUrl = filter_var($videoPath, FILTER_VALIDATE_URL);
            
            // Create temporary files for input and output
            $tempInputFile = $isUrl ? tempnam(sys_get_temp_dir(), 'ffinp_') : $videoPath;
            $tempOutputFile = tempnam(sys_get_temp_dir(), 'ffout_');
            $tempOutputFileMp4 = $tempOutputFile . '.mp4';
            
            Log::debug("Cropping video", [
                'input' => $videoPath, 
                'is_url' => $isUrl,
                'temp_input' => $tempInputFile,
                'temp_output' => $tempOutputFileMp4,
                'crop_x' => $x,
                'crop_y' => $y,
                'crop_width' => $width,
                'crop_height' => $height
            ]);
            
            // Download the video from URL if needed
            if ($isUrl) {
                $client = new \GuzzleHttp\Client();
                $client->get($videoPath, [
                    'sink' => $tempInputFile,
                    'timeout' => 1800,
                    'connect_timeout' => 30,
                    'http_errors' => true,
                ]);
                Log::debug("Downloaded video from URL to: {$tempInputFile}");
            }
            
            // Create output filename
            $filename = 'cropped_video_' . time() . '.mp4';
            $outputPath = 'app/' . $filename;
            $fullOutputPath = storage_path($outputPath);
            
            // Prepare ffmpeg command for cropping
            $escapedInput = escapeshellarg($tempInputFile);
            $escapedOutput = escapeshellarg($fullOutputPath);
            
            // Calculate crop parameters
            $cropFilter = "crop={$width}:{$height}:{$x}:{$y}";
            
            // Build the ffmpeg command with crop filter - with better compression
            $cmd = "ffmpeg -y -i {$escapedInput} -vf \"{$cropFilter}\" -c:v libx264 -preset fast -crf 23 -c:a aac -b:a 128k -movflags +faststart {$escapedOutput} 2>&1";
            
            // Run ffmpeg
            $output = [];
            $returnVar = 0;
            exec($cmd, $output, $returnVar);
            $joinedOutput = implode("\n", $output);
            
            // Check if the command was successful
            if ($returnVar !== 0 || !file_exists($fullOutputPath) || filesize($fullOutputPath) === 0) {
                throw new \Exception('FFmpeg error: ' . $joinedOutput);
            }
            
            // Clean up temporary files
            if ($isUrl && file_exists($tempInputFile)) {
                @unlink($tempInputFile);
            }
            if (file_exists($tempOutputFile)) {
                @unlink($tempOutputFile);
            }
            
            return [
                'path' => $outputPath,
                'filename' => $filename,
                'success' => true
            ];
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Error cropping video: ' . $e->getMessage());
            return null;
        }
    }






}