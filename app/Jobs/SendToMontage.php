<?php

namespace App\Jobs;

use App\Models\VideoModel;
use App\Services\VideoService;

use Illuminate\Bus\Queueable;
use Illuminate\Support\Facades\Http;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

use Illuminate\Support\Facades\Log;



class SendToMontage implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;


    public $tries = 10;
    public $backoff = 60;
    public $timeout = 3600;



    protected $videoId;

    public function __construct($videoId)
    {
        $this->videoId = $videoId;
    }
    
    

    public function handle()
    {
        // call the service that has sendToMontageApi
        $utilitiesService = new VideoService();
        $utilitiesService->sendToMontageApi($this->videoId);
    }




 




















}