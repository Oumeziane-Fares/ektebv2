<?php

namespace App\Jobs;

use App\Services\VideoFeedService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class VideoFeedCreate implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $link;
    public $tries = 3;
    public $timeout = 600;  // 10 minutes

    /**
     * Create a new job instance.
     *
     * @param string $link Video URL to process
     * @return void
     */
    public function __construct(string $link)
    {
        $this->link = $link;
    }

    /**
     * Execute the job.
     *
     * @param VideoFeedService $videoFeedService
     * @return void
     */
    public function handle(VideoFeedService $videoFeedService)
    {
        try {
            Log::info('Processing video feed job', [
                'link' => $this->link
            ]);

            $result = $videoFeedService->processVideoFeed($this->link);
            
            if ($result['success']) {
                Log::info('Video feed job completed successfully', [
                    'link' => $this->link,
                    'id' => $result['id'] ?? null
                ]);
            } else {
                Log::error('Video feed job failed', [
                    'link' => $this->link,
                    'message' => $result['message'] ?? 'Unknown error'
                ]);
            }
        } catch (\Exception $e) {
            Log::error('Exception in VideoFeedCreate job', [
                'link' => $this->link,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            // Throw the exception to retry the job
            throw $e;
        }
    }

    /**
     * Handle a job failure.
     *
     * @param \Throwable $exception
     * @return void
     */
    public function failed(\Throwable $exception)
    {
        Log::error('VideoFeedCreate job failed after retries', [
            'link' => $this->link,
            'error' => $exception->getMessage(),
            'trace' => $exception->getTraceAsString()
        ]);
    }
}
