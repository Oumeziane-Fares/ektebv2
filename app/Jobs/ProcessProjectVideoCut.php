<?php

namespace App\Jobs;

use App\Models\VideoModel;
use App\Services\UtilitiesService;
use App\Jobs\ProcessProjectTranscription;
use GuzzleHttp\Client;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class ProcessProjectVideoCut implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Max seconds this job may run before timing out.
     */
    public int $timeout = 1800; // 30 minutes

    public function __construct(public int $projectId) {}
    

    public function handle(UtilitiesService $utilitiesService): void
    {
        // Initialize VideoModel
        $model = new VideoModel();
        
        // Check and set default meta values if needed
        $model->checkAndSetDefaultMeta($this->projectId);
        
        // Update video status to cutting (2)
        $model->updateVideoInfo($this->projectId, ['status' => 2]);

        try {
            // Get the video details from the database ((GET VIDEO FROM THE DATABASE))
            $model = new VideoModel();
            $video = $model->getVideoById($this->projectId, true);
            if ($video === null) {
                \Log::error('ProcessProjectVideoCut: project not found or missing params', [
                    'project_id' => $this->projectId,
                ]);
                return;
            }

            // Check if we should skip the cutting process
            $skipCutting = (bool)($video['skip_cutting'] ?? false);
            if ($skipCutting) {

                
                // Use video_url as cutted_url
                // i want to remove env('AWS_S3_BASE_URL') from the video_url
                $fileUrl = $video['video_url'];
                $fileUrl = str_replace(env('AWS_S3_BASE_URL'), '', $fileUrl);
                
                if ($fileUrl === '') {
                    \Log::error('ProcessProjectVideoCut: video_url is empty', [
                        'project_id' => $this->projectId,
                    ]);
                    return;
                }
                
                // Update video with video_url as cutted_url
                $model->updateVideoInfo($this->projectId, ['cutted_url' => $fileUrl]);
                
                // Try to generate screenshots directly from video_url
                try {
                    // Download the video to a temporary file
                    $tempVideoFile = tempnam(sys_get_temp_dir(), 'vidscr_');
                    $client = new Client();
                    $client->get(env('AWS_S3_BASE_URL') . $fileUrl, [
                        'sink' => $tempVideoFile,
                        'timeout' => 300,
                        'connect_timeout' => 30,
                    ]);
                    
                    // Extract folder name from video URL
                    $folderName = $model->getVideoById($this->projectId, true);
                    $folderNameForS3 = $folderName['meta']['unique_folder'];
                    $directory = 'ekteb2/' . $folderNameForS3;

                    // Generate screenshots
                    $screenshots = $utilitiesService->generateAndUploadScreenshots($tempVideoFile, $directory, 5);
                    
                    // Clean up temporary file
                    @unlink($tempVideoFile);
                    
                    if ($screenshots) {
                        // Update video meta with covers information
                        $model->updateVideoInfoMeta($this->projectId, ['covers' => $screenshots]);
                        \Log::info('Generated video screenshots successfully for skipped cut', [
                            'project_id' => $this->projectId,
                            'screenshots_count' => count($screenshots)
                        ]);
                    }
                } catch (\Throwable $screenshotError) {
                    \Log::error('Exception generating video screenshots for skipped cut', [
                        'project_id' => $this->projectId,
                        'message' => $screenshotError->getMessage()
                    ]);
                    // Continue with transcription despite screenshot errors
                }
                               
                // Dispatch transcription job after skipping cut
                try {
                    ProcessProjectTranscription::dispatch($this->projectId);
                } catch (\Throwable $dispatchError) {
                    \Log::error('Failed to dispatch ProcessProjectTranscription after skipping cut', [
                        'project_id' => $this->projectId,
                        'message' => $dispatchError->getMessage(),
                    ]);
                }
                
                return;
            }

            // ((GET VIDEO URL, START TIME, END TIME FROM THE VIDEO DATA))
            $fileUrl = $video['video_url'];
            $startTime = (string) ($video['start_time'] ?? '');
            $endTime = (string) ($video['end_time'] ?? '');

            if ($fileUrl === '' || $startTime === '' || $endTime === '') {
                \Log::error('ProcessProjectVideoCut: missing required fields', [
                    'project_id' => $this->projectId,
                    'file_url' => $fileUrl,
                    'start_time' => $startTime,
                    'end_time' => $endTime,
                ]);
                return;
            }



            // Extract folder from video URL to use same folder

            $folderName = $model->getVideoById($this->projectId, true);
            $folderNameForS3 = $folderName['meta']['unique_folder'];
            $directory = 'ekteb2/' . $folderNameForS3;

            // Use the utility service to cut the video
            $cutResult = $utilitiesService->cutVideo($fileUrl, $startTime, $endTime, $directory);
            
            // Check if cutting failed
            if ($cutResult === null) {
                \Log::error('ProcessProjectVideoCut: video cutting failed', [
                    'project_id' => $this->projectId,
                ]);
                return;
            }
            
            // Extract results
            $uploadedUrl = $cutResult['url'];
            $tempOutputFileMp4 = $cutResult['tempFile'];
            $tempInputFile = $cutResult['tempInputFile'];
            $tempOutputFile = $cutResult['tempOutputFile'];
            $directory = $cutResult['directory'];

            // ((UPDATE VIDEO CUTTED URL IN THE DATABASE))
            $model->updateVideoInfo($this->projectId, ['cutted_url' => $uploadedUrl]);
            
            // Generate and upload 5 screenshots from the video
            try {
                $screenshots = $utilitiesService->generateAndUploadScreenshots($tempOutputFileMp4, $directory, 5);
                
                if ($screenshots) {
                    // Update video meta with covers information
                    $model->updateVideoInfoMeta($this->projectId, ['covers' => $screenshots]);
                    \Log::info('Generated video screenshots successfully', [
                        'project_id' => $this->projectId,
                        'screenshots_count' => count($screenshots)
                    ]);
                } else {
                    \Log::warning('Failed to generate video screenshots', [
                        'project_id' => $this->projectId
                    ]);
                }
            } catch (\Throwable $screenshotError) {
                \Log::error('Exception generating video screenshots', [
                    'project_id' => $this->projectId,
                    'message' => $screenshotError->getMessage(),
                    'trace' => $screenshotError->getTraceAsString()
                ]);
                // Continue with transcription despite screenshot errors
            }
            
            // ((DELETE TEMPORARY FILES))
            @unlink($tempInputFile);
            @unlink($tempOutputFileMp4);
            @unlink($tempOutputFile);

            // Update status to analysis/transcription (3)
            $model->updateVideoInfo($this->projectId, ['status' => 3]);

            // Dispatch transcription job after successful cut upload
            try {
                ProcessProjectTranscription::dispatch($this->projectId);
            } catch (\Throwable $dispatchError) {
                \Log::error('Failed to dispatch ProcessProjectTranscription', [
                    'project_id' => $this->projectId,
                    'message' => $dispatchError->getMessage(),
                ]);
            }
        } catch (\Throwable $e) {
            \Log::error('ProcessProjectVideoCut exception', [
                'project_id' => $this->projectId,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }

}


