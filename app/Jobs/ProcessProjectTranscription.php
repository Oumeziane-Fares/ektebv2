<?php

namespace App\Jobs;

use App\Models\VideoModel;
use App\Services\UtilitiesService;

use Illuminate\Bus\Queueable;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\DB;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use App\Services\VideoService;

class ProcessProjectTranscription implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $timeout = 3600; // 60 minutes

    public function __construct(public int $projectId) {}
    

    public function handle(UtilitiesService $utilitiesService): void
    {
        
        // update video status to analysis/transcription (3)
        $model = new VideoModel();
        $model->updateVideoInfo($this->projectId, ['status' => 3]);

        try {
            // 1. Get video details from the database
            $model = new VideoModel();
            $video = $model->getVideoById($this->projectId, true);
            if ($video === null) {
                \Log::error('ProcessProjectTranscription: project not found', [
                    'project_id' => $this->projectId,
                ]);
                return;
            }

            // 1.1 Extract cutted URL, original language, and translated language
            $cuttedUrl = $video['cutted_url'];
            $originalLang = (string) ($video['original_lang'] ?? 'auto');
            $translatedLang = (string) ($video['translated_lang'] ?? 'arabic');
            $skipTranscription = (bool)($video['skip_transcription'] ?? false);


            if ($cuttedUrl === '') {
                \Log::error('ProcessProjectTranscription: cutted_url is empty', [
                    'project_id' => $this->projectId,
                ]);
                return;
            }
            
            // Check if we should skip the transcription process
            if ($skipTranscription) {
                // Use empty_file.srt for both original and translated SRTs
                $emptyFileUrl = env('AWS_S3_BASE_URL') . 'ekteb2/videos/empty_video/empty_video.srt';
                
                // Update video with empty SRT files
                $model->updateVideoInfo($this->projectId, ['srt_original' => $emptyFileUrl, 'srt_translated' => $emptyFileUrl]);
                
                // Update status to completed (4) since we're skipping transcription
                $model->updateVideoInfo($this->projectId, ['status' => 4]);
                

                
                return;
            }

            // 2. Call the transcription API with the cutted URL and languages
            $apiResult = $utilitiesService->callTranscribeApi($cuttedUrl, (string)$originalLang, (string)$translatedLang);
            if (!$apiResult || empty($apiResult['success'])) {
                \Log::error('ProcessProjectTranscription: API failed', [
                    'project_id' => $this->projectId,
                    'result' => $apiResult,
                ]);
                return;
            }

            // 2.1 Extract original and translated SRT URLs from the API result
            $originalNameUrl = (string) ($apiResult['original_srt_file'] ?? '');
            $translatedNameUrl = (string) ($apiResult['translated_srt_file'] ?? '');
            if ($originalNameUrl === '' || $translatedNameUrl === '') {
                \Log::error('ProcessProjectTranscription: missing SRT URLs in response', [
                    'project_id' => $this->projectId,
                    'result' => $apiResult,
                ]);
                return;
            }

            // 3. Prepare S3 directory and filenames
            // Extract folder from cutted URL to use same folder

            $folderName = $model->getVideoById($this->projectId, true);
            $folderNameForS3 = $folderName['meta']['unique_folder'];
            $directory = 'ekteb2/' . $folderNameForS3;
            
            $filenameBase = time() . '_' . uniqid();
            $originalName = $filenameBase . '_original.srt';
            $translatedName = $filenameBase . '_translated.srt';

            // 4. Download and upload SRT files directly to S3
            try {
                $utilitiesService = new UtilitiesService();
                
                // Download original SRT file
                $originalResponse = Http::timeout(30)->get($originalNameUrl);
                if (!$originalResponse->successful()) {
                    \Log::error('ProcessProjectTranscription: Failed to download original SRT file', [
                        'project_id' => $this->projectId,
                        'url' => $originalNameUrl,
                        'status' => $originalResponse->status(),
                    ]);
                    return;
                }
                
                // Download translated SRT file
                $translatedResponse = Http::timeout(30)->get($translatedNameUrl);
                if (!$translatedResponse->successful()) {
                    \Log::error('ProcessProjectTranscription: Failed to download translated SRT file', [
                        'project_id' => $this->projectId,
                        'url' => $translatedNameUrl,
                        'status' => $translatedResponse->status(),
                    ]);
                    return;
                }
                
                // Upload SRT files to S3
                $originalS3Key = trim($directory, '/') . '/' . $originalName;
                $translatedS3Key = trim($directory, '/') . '/' . $translatedName;
                
                $originalDir      = dirname($originalS3Key);
                $originalFilename = basename($originalS3Key);

                $translatedDir      = dirname($translatedS3Key);
                $translatedFilename = basename($translatedS3Key);

                $originalUploaded = $utilitiesService->uploadToS3(
                    $originalResponse->body(),  
                    $originalDir,                
                    $originalFilename,           
                    'text/srt',                 
                    false                      
                );

                $translatedUploaded = $utilitiesService->uploadToS3(
                    $translatedResponse->body(),
                    $translatedDir,
                    $translatedFilename,
                    'text/srt',
                    false
                );
                

            } catch (\Exception $e) {
                \Log::error('ProcessProjectTranscription: Error during download/upload process', [
                    'project_id' => $this->projectId,
                    'message' => $e->getMessage(),
                    'trace' => $e->getTraceAsString(),
                ]);
                return;
            }

            if (!$originalUploaded || !$translatedUploaded) {
                \Log::error('ProcessProjectTranscription: upload failed', [
                    'project_id' => $this->projectId,
                    'original_uploaded' => $originalUploaded,
                    'translated_uploaded' => $translatedUploaded,
                ]);
                return;
            }

            // 7. Update video SRT URLs in the database
            $model->updateVideoInfo($this->projectId, ['srt_original' => $originalUploaded, 'srt_translated' => $translatedUploaded]);
            
            // 8. Update video status to completed (4)
            $model->updateVideoInfo($this->projectId, ['status' => 4]);

            // 9. Format date using OpenAI
            try {
                // Get platform ID from video
                $video = $model->getVideoById($this->projectId, true);
                if ($video && isset($video['platform_id']) && isset($video['date'])) {
                    // Get date format for the platform
                    $dateFormat = $model->getDateFormatForPlatform($video['platform_id']);
                    
                    if ($dateFormat) {
                        // Call OpenAI to format the date
                        $formattedDate = $utilitiesService->callOpenAI($video['date'], $dateFormat);
                        
                        if ($formattedDate) {
                            // Update meta with formatted date using the VideoModel method
                            $model->updateVideoInfoMeta($this->projectId, ['date_formated' => $formattedDate]);
                            
                            \Log::info('Date formatting completed', [
                                'project_id' => $this->projectId,
                                'original_date' => $video['date'],
                                'format' => $dateFormat,
                                'formatted_date' => $formattedDate
                            ]);
                        }
                    }
                }
            } catch (\Exception $e) {
                \Log::error('Error formatting date with OpenAI', [
                    'project_id' => $this->projectId,
                    'message' => $e->getMessage()
                ]);
                // Continue even if date formatting fails
            }


            // 10. Update video title in the database
            $model = new VideoModel();
            $video = $model->getVideoById($this->projectId, true);
            $autoCreateMetadata = (bool)($video['auto_create_metadata'] ?? false);
            if (!$autoCreateMetadata) {
                $model->updateVideoInfoMeta($this->projectId, ['title' => $video['meta']['title']]);
                $model->updateVideoInfoMeta($this->projectId, ['main_title' => $video['meta']['main_title']]);
            } else {
                try {
                    // 1. Get the SRT file URL from the video data
                    $srtUrl = $video['srt_translated'];
                    $videoService = new VideoService();

                    // 2. Fetch content of SRT
                    $srtContent = $videoService->fetchSrtContent($srtUrl);

                    // 3. Send content to OpenAI to get title
                    $generatedTitle = $videoService->generateTitleFromSrt($srtContent);
                    
                    // 4. Update video title in the database
                    $model->updateVideoInfoMeta($this->projectId, ['title' => $generatedTitle]);
                    $model->updateVideoInfoMeta($this->projectId, ['main_title' => $generatedTitle]);

                } catch (\Exception $e) {
                    \Log::error('Error in automatic title generation', [
                        'project_id' => $this->projectId,
                        'message' => $e->getMessage()
                    ]);
                }
            }
        } catch (\Throwable $e) {
            \Log::error('ProcessProjectTranscription exception', [
                'project_id' => $this->projectId,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }
}
