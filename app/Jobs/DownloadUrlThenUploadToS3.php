<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use App\Services\UtilitiesService;
use App\Models\ProjectModel;

class DownloadUrlThenUploadToS3 implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * The number of times the job may be attempted.
     */
    public $tries = 3;

    /**
     * The number of seconds the job can run before timing out.
     */
    public $timeout = 1200; // 20 minutes

    /**
     * The project ID.
     */
    protected $projectId;

    /**
     * The video URL to download.
     */
    protected $videoUrl;

    /**
     * Create a new job instance.
     */
    public function __construct(int $projectId, string $videoUrl)
    {
        $this->projectId = $projectId;
        $this->videoUrl = $videoUrl;
    }

    /**
     * Execute the job.
     */
    public function handle(UtilitiesService $uploadService): void
    {
        
        try {
            // 1. Create directory path for project
            $baseDir = 'ekteb2/projects';
            $projectDir = "{$baseDir}/{$this->projectId}";
            
            // 2. Get the external API URL for downloading
            $downloadApiUrl = "http://smd.wisdar.net/downloads?url=" . urlencode($this->videoUrl);
            
            // 3. Create project log entry to track progress

            $logId = ProjectModel::createProjectLog($this->projectId, 1, 10);

            
            // 4. Upload to S3 using the service
            $s3VideoUrl = $uploadService->downloadFromUrlAndUploadToS3(
                $downloadApiUrl,
                $projectDir
            );
            
            if (!$s3VideoUrl) {
                return;
            }
            
            // 5. Update the project in the database with the new URL
            $updated = ProjectModel::updateVideoUrl($this->projectId, $s3VideoUrl);
            
            // 6. Update project log to mark completion
            $updateResult = ProjectModel::updateProjectLogByProjectId($this->projectId, 1, 100);

            
        } catch (\Exception $e) {

            // Re-throw the exception if we have tries left
            if ($this->attempts() < $this->tries) {
                throw $e;
            }
        }
    }

}