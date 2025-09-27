<?php

namespace App\Jobs;

use App\Services\UtilitiesService;
use App\Models\VideoModel;
use App\Jobs\ProcessProjectVideoCut;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class ProcessProjectVideoDownload implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Max seconds this job may run before timing out.
     */
    public int $timeout = 1200; // 20 minutes

    /**
     * Create a new job instance.
     */
    public function __construct(public int $projectId) {}

    /**
     * Execute the job.
     */
    public function handle(UtilitiesService $utilitiesService): void
    {
        // Get video details from database including source_url
        $model = new VideoModel();
        $video = $model->getVideoById($this->projectId, true);
        
        if ($video === null) {
            \Log::error('ProcessProjectVideoDownload: project not found', [
                'project_id' => $this->projectId,
            ]);
            return;
        }

        $sourceUrl = $video['source_url'];

        \Log::error('ProcessProjectVideoDownload: source_url', [
            'source_url' => $sourceUrl,
        ]);

        if (empty($sourceUrl)) {
            \Log::error('ProcessProjectVideoDownload: source_url is empty', [
                'project_id' => $this->projectId,
            ]);
            return;
        }
        
        // Create unique folder with timestamp
        $folderName = time() . '_' . uniqid();
        $directory = 'ekteb2/videos/' . $folderName;
        $filename = time() . '_' . uniqid() . '.mp4';


        try {
            // Download the video from the source URL and upload it to S3 ((DOWNLOAD AND UPLOAD VIDEO TO S3))
            $uploadResult = $utilitiesService->downloadThenUploadToS3($sourceUrl, $directory, $filename);

            if ($uploadResult === null) {
                \Log::error('ProcessProjectVideoDownload failed: upload returned null', [
                    'project_id' => $this->projectId,
                    'source_url' => $sourceUrl,
                    'directory' => $directory,
                    'filename' => $filename,
                ]);
                return;
            }

            $uploadedUrl = $uploadResult['url'];
            $videoTitle = $uploadResult['title'];
            $videoDescription = $uploadResult['description'];

            // Create video model instance
            $videoModel = new VideoModel();
            
            // Persist the resulting S3 URL to the video record ((UPDATE VIDEO URL IN THE DATABASE))
            $videoModel->updateVideoInfo($this->projectId, ['video_url' => $uploadedUrl]);
            
            // Store video title and description in meta column
            $videoModel->updateVideoInfoMeta($this->projectId, ['title' => $videoTitle, 'description' => $videoDescription]);


            // Chain the video cutting job after successful download ((GO TO CUT THE VIDEO JOB))
            try {
                ProcessProjectVideoCut::dispatch($this->projectId);
            } catch (\Throwable $dispatchError) {
                \Log::error('Failed to dispatch ProcessProjectVideoCut', [
                    'project_id' => $this->projectId,
                    'message' => $dispatchError->getMessage(),
                ]);
            }
        } catch (\Throwable $e) {
            \Log::error('ProcessProjectVideoDownload exception', [
                'project_id' => $this->projectId,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }
}


