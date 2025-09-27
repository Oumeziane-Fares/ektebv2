<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\VideoModel;
use App\Services\VideoService;
use App\Services\UtilitiesService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;
use App\Jobs\SendToMontage;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use App\Jobs\ProcessProjectTranscription;
use Illuminate\Support\Facades\Auth;
class VideoController extends Controller
{



















    ////////////////////////////////////////////////////////////
    // create video page functions
    ////////////////////////////////////////////////////////////





    // Load page
    // Create video page
    public function create(): Response
    {
        $authId = Auth::id();
        $allowedRoles = ['owner', 'coordinator'];
        $isTest = isAdmin($authId);

        // 1. check permission
        if (!hasPermission($authId, $allowedRoles)) {
            return $this->forbidden();
        }

        
        // 2. get platforms (admin or user's platforms)
        $videoModel = new VideoModel();
        $platforms = $videoModel->getPlatforms($authId, isAdmin($authId));

        // 3. render page
        return Inertia::render('videos/create', [
            'platforms' => $platforms,
            'isTest' => $isTest
        ]);
    }
    
    

    


    // get video duration from url api
    // WE USE IT IN : FOR CREATE PAGE TO GET THE VIDEO DURATION IN web.php ROUTE
    public function videoDuration(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'url' => 'required|url',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $url = (string) $request->input('url', '');

        $service_duration = new UtilitiesService();
        $result = $service_duration->fetchVideoDuration($url);

        if (isset($result['error'])) {
            $status = (int) ($result['status'] ?? 500);
            return response()->json(['error' => $result['error']], $status);
        }

        // Now always returning ['len' => 'hh:mm:ss'] with proper formatting
        return response()->json(['len' => $result['len'] ?? '00:00:00']);
    }







    // create video function
    // WE USE IT IN : FOR CREATE PAGE TO START THE PROCESS IN web.php ROUTE
    public function store(Request $request)
    {
        try {
            $authId = Auth::id();
            // Generate a unique folder name for this upload batch
            $uniqueFolder = 'videos/' . time() . '_' . uniqid();

            // Prepare data with both source URLs (external links) and uploaded files
            // Each file and each URL will create a separate project
            $data = [
                'source_urls'        => $request->input('source_urls', []),     // External video URLs
                'uploaded_urls'      => [],                                      // Will contain S3 URLs for uploaded files
                'platforms'          => $request->input('platforms', []),
                'original_lang'      => (string) $request->input('original_lang'),
                'source'             => $request->input('source'),
                'location'           => $request->input('location'),
                'time_segments'      => $request->input('time_segments', []),
                'start_time'         => (string) $request->input('start_time'),
                'end_time'           => (string) $request->input('end_time'),
                'date'               => (string) $request->input('date'),
                'skip_cutting'       => (bool) $request->input('skip_cutting', false),
                'skip_transcription' => (bool) $request->input('skip_transcription', false),
                'direct_montage'     => (bool) $request->input('direct_montage', false),
                'title'              => (string) $request->input('title'),  // title of the video
                'auto_create_metadata' => (bool) $request->input('auto_create_metadata', false),
                'is_test'            => (bool) $request->input('is_test', false),
                'unique_folder'      => $uniqueFolder,
            ];

            // Validate input BEFORE any processing
            $validator = Validator::make($data, [
                'source_urls'        => ['array'],
                'source_urls.*'      => ['string'],
                'uploaded_urls'      => ['nullable', 'array'],
                'uploaded_urls.*'    => ['nullable', 'string'],
                'original_lang'      => ['required', 'string', 'max:10'],
                'platforms'          => ['required', 'array', 'min:1'],
                'platforms.*'        => ['integer'],
                'source'             => ['nullable', 'string', 'max:255'],
                'location'           => ['nullable', 'string', 'max:255'],
                'time_segments'               => ['nullable', 'array'],
                'time_segments.*.id'          => ['nullable', 'string'],
                'time_segments.*.start_time'  => ['nullable', 'regex:/^\d{2}:\d{2}:\d{2}$/'],
                'time_segments.*.end_time'    => ['nullable', 'regex:/^\d{2}:\d{2}:\d{2}$/'],
                'start_time' => ['nullable', 'regex:/^\d{2}:\d{2}:\d{2}$/'],
                'end_time'   => ['nullable', 'regex:/^\d{2}:\d{2}:\d{2}$/'],
                'date'               => ['required', 'date_format:Y-m-d'],
                'skip_cutting'       => ['nullable', 'boolean'],
                'skip_transcription' => ['nullable', 'boolean'],
                'direct_montage'     => ['nullable', 'boolean'],
                'title'              => ['nullable', 'string', 'max:255'],
                'auto_create_metadata' => ['nullable', 'boolean'],
                'is_test'            => ['nullable', 'boolean'],
                'unique_folder'      => ['required', 'string'],
            ]);


            if ($validator->fails()) {
                throw new ValidationException($validator);
            }

            // Get validated data
            $validated = $validator->validated();

            // Process uploaded files after validation
            // Each uploaded file will be stored in S3 and create a separate project
            $files = $request->file('source_files', []);
            if (!empty($files)) {
                $utilitiesService = new UtilitiesService();
                $validated['uploaded_urls'] = $utilitiesService->uploadFilesToS3($files, $uniqueFolder);
            }

            // Create video projects
            // Each file + each URL will create separate projects
            // Formula: Total projects = (files + URLs) × platforms × time_segments
            $service_video = new VideoService();
            $projectIds = $service_video->store((int)$authId, $validated);

        } catch (\Exception $e) {
            throw $e;
        }

        return redirect()->route('videos.index');
    }






























































    ////////////////////////////////////////////////////////////
    // index page functions
    ////////////////////////////////////////////////////////////



    /**
     * WE USE IT IN : FOR INDEX PAGE IN web.php ROUTE
     * Display project index with pagination and filters
     */
    public function index(Request $request): Response
    {
        $authId = Auth::id();
        $allowedRoles = ['owner', 'coordinator', 'editor'];

        // Check permissions
        if (!hasPermission($authId, $allowedRoles)) {
            return $this->forbidden();
        }

        // Filters
        $page       = (int) $request->query('page', 1);
        $perPage    = (int) $request->query('per_page', 10);
        $platformId = $request->query('platform_id') ? (int) $request->query('platform_id') : null;
        $userId     = $request->query('user_id') ? (int) $request->query('user_id') : null;
        $status     = $request->query('status') ? (int) $request->query('status') : null;
        $service    = new VideoService();

        $pagination = $service->index($page, $perPage, $platformId, $userId, $status);
        $users      = $service->getUsers($authId, isAdmin($authId));
        $platforms  = $service->getPlatforms($authId, isAdmin($authId));


        return Inertia::render('videos/index', [
            'projects'   => $pagination['data'],
            'pagination' => [
                'total'        => $pagination['total'],
                'per_page'     => $pagination['per_page'],
                'current_page' => $pagination['current_page'],
                'last_page'    => $pagination['last_page'],
            ],
            'users'      => $users,
            'platforms'  => $platforms,
            'filters'    => [
                'platform_id' => $platformId,
                'user_id'     => $userId,
                'status'      => $status,
            ],
        ]);
    }



    public function indexTestVideos(Request $request): Response
    {
        $authId = Auth::id();
        $allowedRoles = ['owner', 'coordinator', 'editor'];

        // Check permissions
        if (!hasPermission($authId, $allowedRoles)) {
            return $this->forbidden();
        }

        // Filters
        $page       = (int) $request->query('page', 1);
        $perPage    = (int) $request->query('per_page', 10);
        $platformId = $request->query('platform_id') ? (int) $request->query('platform_id') : null;
        $userId     = $request->query('user_id') ? (int) $request->query('user_id') : null;
        $status     = $request->query('status') ? (int) $request->query('status') : null;

        $service    = new VideoService();
        $pagination = $service->indexTestVideos($page, $perPage, $platformId, $userId, $status);
        $users      = $service->getUsers($authId, isAdmin($authId));
        $platforms  = $service->getPlatforms($authId, isAdmin($authId));


        return Inertia::render('videos/index-test-videos', [
            'projects'   => $pagination['data'],
            'pagination' => [
                'total'        => $pagination['total'],
                'per_page'     => $pagination['per_page'],
                'current_page' => $pagination['current_page'],
                'last_page'    => $pagination['last_page'],
            ],
            'users'      => $users,
            'platforms'  => $platforms,
            'filters'    => [
                'platform_id' => $platformId,
                'user_id'     => $userId,
                'status'      => $status,
            ],
        ]);
    }

















    /**
     * Delete selected projects with their associated S3 files
     * WE USE IT IN : FOR DELETE PAGE TO DELETE THE VIDEOS IN web.php ROUTE
     */
    public function deleteVideos(Request $request): JsonResponse
    {
        $projectIds = $request->input('project_ids', []);
        
        if (empty($projectIds)) {
            return response()->json([
                'success' => false,
                'message' => 'No projects selected'
            ], 400);
        }
        
        $service = new VideoService();
        $result = $service->deleteVideos($projectIds);
        
        return response()->json($result);
    }


    // function to retry the process
    // WE USE IT IN : FOR RESULTS PAGE TO RETRY THE PROCESS IN web.php ROUTE
    public function retryProcess($id)
    {
       ProcessProjectTranscription::dispatch($id);
       return redirect()->route('videos.index');
    }




















































    ////////////////////////////////////////////////////////////
    // results page functions
    ////////////////////////////////////////////////////////////


    /**
     * Display project results/details
     * WE USE IT IN : FOR RESULTS PAGE IN web.php ROUTE
     */
    public function results(Request $request, $id): Response
    {
        $authId = Auth::id();
        $allowedRoles = ['owner', 'coordinator', 'editor'];

        // Check permissions
        if (!hasPermission($authId, $allowedRoles)) {
            return $this->forbidden();
        }

        $videoId = (int) $id;

        $service = new VideoService();
        $video = $service->getVideoById($videoId, isAdmin($authId), $authId);

        // that means he reach to this page without permission
        if (!$video) {
            return $this->forbidden();
        }

        return Inertia::render('videos/results', [
            'video' => $video,
        ]);
    }




    // update video info
    // WE USE IT IN : FOR RESULTS PAGE IN web.php ROUTE
    public function updateVideoInfo(Request $request, int $id)
    {
        $videoService = new VideoService();

        try {
            //  Get current video
            $video = $videoService->getVideoById($id, true);

            //  Prepare data
            $data = $request->all();

            //  Parse speakers if provided
            if ($request->filled('speakers')) {
                $speakers = json_decode($request->input('speakers'), true);
                $data['speakers'] = is_array($speakers) ? $speakers : [];
            }

            //  Update video info
            $videoService->updateVideoInfo($id, $data);

            //  Update subtitles if provided
            $originalSubs   = json_decode($request->input('original_subtitles', '[]'), true);
            $translatedSubs = json_decode($request->input('translated_subtitles', '[]'), true);

            if (!empty($originalSubs) || !empty($translatedSubs)) {
                $videoService->updateSubtitles($id, $originalSubs, $translatedSubs);
            }

            return back()->with('message', [
                'type'       => 'success',
                'titleKey'   => 'alerts.successTitle',
                'messageKey' => 'alerts.videoInfoUpdateSuccess',
            ]);

        } catch (\Exception $e) {
            Log::error('Error in Video update', [
                'id'      => $id,
                'message' => $e->getMessage(),
            ]);

            return back()->with('error', 'An error occurred while updating video');
        }
    }

    
    
       /**
    * Add a cover image to a video project
    * WE USE IT IN : FOR RESULTS PAGE IN web.php ROUTE
    * @param Request $request
    * @param int $id Project ID
    * @return \Illuminate\Http\RedirectResponse
    */
    public function addCover(Request $request, $id)
    {
        try {
            $authId = Auth::id();
            // Validate the request
            $request->validate([
                'cover_image' => 'required|file|image|max:10240', // 10MB max
            ]);
            
            // Get the video using VideoModel
            $videoService = new VideoService();
            $video = $videoService->getVideoById($id, true);
            
            // Extract meta data from the video (already decoded by the model)
            $meta = $video['meta'];
            
           
            // Get the unique folder for this project
            $uniqueFolder = $meta['unique_folder'];
            
            
            
            // Initialize covers array if it doesn't exist
            if (!isset($meta['covers'])) {
                $meta['covers'] = [];
            }

               
               // Get the current covers
            $currentCovers = $meta['covers'];
            
            
            
            // Find the highest number slot currently in use
            $lastCoverKey = 0;
            foreach (array_keys($currentCovers) as $key) {
                if (is_numeric($key) && (int)$key > $lastCoverKey) {
                    $lastCoverKey = (int)$key;
                }
            }
            
            
            // Use the next slot number
            $newCover = (string)($lastCoverKey + 1);
            
            
            
            // Get the uploaded file
            $coverImage = $request->file('cover_image');
            
            // Generate unique filename with timestamp
            $filename = time() . '_' . uniqid() . '_cover' . $newCover . '.' . $coverImage->getClientOriginalExtension();
            
            // Directory path for S3 using the unique folder
            $directory = 'ekteb2/' . $uniqueFolder;
            
            // Upload to S3 using UtilitiesService
            $utilityService = app(\App\Services\UtilitiesService::class);
            $s3Path = $utilityService->uploadToS3(
                $coverImage->getRealPath(),
                $directory,
                $filename,
                $coverImage->getMimeType(),
                true
            );
            
            if (!$s3Path) {
                throw new \Exception('Failed to upload cover image');
            }
            
            $updatedCovers = [];
            
            foreach ($currentCovers as $key => $value) {
                $updatedCovers[$key] = $value;
            }
            
            $updatedCovers[$newCover] = $s3Path;
            
            // Only set 'selected' if it doesn't exist
            if (!isset($updatedCovers['selected'])) {
                $updatedCovers['selected'] = $s3Path;
            }
            
           // Update just the covers part of the meta in database
           $videoService = new VideoService();
           $videoService->updateVideoInfoMeta($id, ['covers' => $updatedCovers]);
            
            // Return success response
            return redirect()->back()->with('message', [
                'type' => 'success',
                'titleKey' => 'alerts.successTitle',
                'messageKey' => 'videos.coverAddedSuccessfully'
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error adding cover image', [
                'id' => $id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return redirect()->back()->with('message', [
                'type' => 'error',
                'titleKey' => 'alerts.errorTitle',
                'messageKey' => 'videos.errorAddingCover'
            ]);
        }
    }
    
    
   /**
    * Delete a cover image from a video project
    * 
    * @param Request $request
    * @param int $id Project ID
    * @return \Illuminate\Http\RedirectResponse
    */
    public function deleteCover(Request $request, $id)
    {
        try {
            $authId = Auth::id();
            // Validate the request
            $request->validate([
                'coverKey' => 'required|string',
            ]);
            
            // Get the cover key to delete
            $coverKey = $request->input('coverKey');
            
            // Get the video using VideoModel
            $videoModel = new VideoModel();
            $video = $videoModel->getVideoById($id, true);
            
            
            // Extract meta data from the video (already decoded by the model)
            $meta = $video['meta'];
                         
            $covers = $meta['covers'];
            // Remove the cover
            unset($covers[$coverKey]);
              
            // Update just the covers part of the meta in database
            $updatemodel = new VideoModel();
            $updatemodel->updateVideoInfoMeta($id, ['covers' => $covers]);
            // Return success response
            return redirect()->back()->with('message', [
                'type' => 'success',
                'titleKey' => 'alerts.successTitle',
                'messageKey' => 'videos.coverDeletedSuccessfully'
            ]);
            
        } catch (\Exception $e) {
           dd($e);
        }
    }


    


    // update video status
    /**
     * Replace a subtitle file (original or translated)
     * WE USE IT IN : FOR RESULTS PAGE IN web.php ROUTE
     *
     * @param int $id Video ID
     * @param Request $request Request with file and fileType
     * @return Response
     */
    public function replaceSubtitleFile($id, Request $request)
    {
        try {
            // Validate the request
            $request->validate([
                'file' => 'required|file|mimes:txt,srt,vtt|max:2048', // Accept SRT, VTT and TXT files, max 2MB
                'fileType' => 'required|in:original,translated', // Must be one of these two values
            ]);

            // Get file content
            $file = $request->file('file');
            $fileContent = file_get_contents($file->getRealPath());          
            $fileType = $request->input('fileType');
            
            

            // Update subtitle file using service
            $videoService = new VideoService();
            $result = $videoService->replaceSubtitleFile((int)$id, $fileType, $fileContent);

            if ($result) {
                // Get the updated video data
                $videoModel = new VideoModel();
                $video = $videoModel->getVideoById((int)$id, true);

                return redirect()->back()->with('message', [
                    'type' => 'success',
                    'titleKey' => 'alerts.successTitle',
                    'messageKey' => $fileType === 'original' 
                        ? 'videos.originalSubtitlesUpdated' 
                        : 'videos.translatedSubtitlesUpdated',
                ]);
            }

            return redirect()->back()->with('message', [
                'type' => 'error',
                'titleKey' => 'alerts.errorTitle',
                'messageKey' => 'videos.errorProcessingFile',
            ]);
        } catch (\Exception $e) {
            \Log::error('Error in replaceSubtitleFile: ' . $e->getMessage());
            return redirect()->back()->with('message', [
                'type' => 'error',
                'titleKey' => 'alerts.errorTitle',
                'messageKey' => 'videos.errorProcessingFile',
            ]);
        }
    }



    // Send to montage queue
    // WE USE IT IN : FOR RESULTS PAGE IN web.php ROUTE
    public function sendToMontageApi(Request $request)
    {
        $videoId = $request->input('video_id');

        // send to montage queue
        SendToMontage::dispatch($videoId)->onQueue('montage');

        return response()->json([
            'message' => "Video $videoId has been dispatched to montage queue"
        ]);
    }





    
    /**
     * Download a subtitle file
     *
     * @param int $id Video ID
     * @param string $type Type of subtitle file ('original' or 'translated')
     * @return \Symfony\Component\HttpFoundation\BinaryFileResponse|\Illuminate\Http\RedirectResponse
     */
    public function downloadSubtitle(int $id, string $type)
    {
        try {
            
            $videoService = new VideoService();
            $model = new VideoModel();
            
            // Get the video
            $video = $model->getVideoById($id, true);
            
            // Check if the requested subtitle file exists
            $fileUrl = $video["srt_{$type}"];
                        
            // Generate a descriptive filename
            $fileName = "subtitle_{$type}_{$id}.srt";
            
            // Download the file
            $result = $videoService->downloadSubtitleFile($fileUrl, $fileName);

            
            if (!$result['status']) {
                return back()->with('error', $result['message']);
            }
            
            // Create a response with the file content
            return response($result['content'])
                ->header('Content-Type', $result['mimeType'])
                ->header('Content-Disposition', "attachment; filename={$result['fileName']}");
                
        } catch (\Exception $e) {
            Log::error('Error downloading subtitle: ' . $e->getMessage());
            return back()->with('error', 'An error occurred while downloading the subtitle file');
        }
    }
























    /**
     * Proxy for image requests to avoid CORS issues for crop image modal
     * 
     * @param \Illuminate\Http\Request $request
     * @return \Illuminate\Http\Response
     */
    public function proxyImage(Request $request)
    {
        try {
            $url = $request->query('url');
            // Use PHP's file_get_contents with a stream context for better reliability
            $context = stream_context_create([
                'http' => [
                    'timeout' => 30, // 30 seconds timeout
                    'header' => [
                        'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36'
                    ]
                ],
                'ssl' => [
                    'verify_peer' => false,
                    'verify_peer_name' => false
                ]
            ]);
            
            $imageContent = @file_get_contents($url, false, $context);
            
            if ($imageContent === false) {
                Log::error('Failed to fetch image content from URL: ' . $url);
                return response()->json(['error' => 'Failed to fetch image'], 404);
            }
            
            // Get image mime type
            $finfo = new \finfo(FILEINFO_MIME_TYPE);
            $contentType = $finfo->buffer($imageContent) ?: 'image/jpeg';
            
            // Return the image with the appropriate content type
            return response($imageContent)
                ->header('Content-Type', $contentType)
                ->header('Access-Control-Allow-Origin', '*')
                ->header('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
        } catch (\Exception $e) {
            Log::error('Error proxying image: ' . $e->getMessage());
            return response()->json(['error' => 'Error fetching image: ' . $e->getMessage()], 500);
        }
    }
    
    /**
     * Proxy video requests to avoid CORS issues for crop video modal
     * 
     * @param Request $request
     * @return \Illuminate\Http\Response
     */
    public function proxyVideo(Request $request)
    {
        try {
            $url = $request->query('url');
            // Use PHP's readfile with a stream context for better reliability with large files
            $context = stream_context_create([
                'http' => [
                    'timeout' => 60, // 60 seconds timeout for videos (larger files)
                    'header' => [
                        'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36'
                    ]
                ],
                'ssl' => [
                    'verify_peer' => false,
                    'verify_peer_name' => false
                ]
            ]);
            
            // Get file headers to determine content type and size
            $headers = get_headers($url, 1);
            
            if ($headers === false) {
                Log::error('Failed to fetch video headers from URL: ' . $url);
                return response()->json(['error' => 'Failed to fetch video'], 404);
            }
            
            // Set appropriate content type
            $contentType = isset($headers['Content-Type']) ? $headers['Content-Type'] : 'video/mp4';
            if (is_array($contentType)) {
                $contentType = end($contentType);
            }
            
            // Set appropriate content length if available
            $contentLength = isset($headers['Content-Length']) ? $headers['Content-Length'] : null;
            if (is_array($contentLength)) {
                $contentLength = end($contentLength);
            }
            
            // Prepare response headers
            $responseHeaders = [
                'Content-Type' => $contentType,
                'Access-Control-Allow-Origin' => '*',
                'Cache-Control' => 'public, max-age=86400' // Cache for 24 hours
            ];
            
            if ($contentLength) {
                $responseHeaders['Content-Length'] = $contentLength;
            }
            
            // Stream the file directly to output
            return response()->stream(function () use ($url, $context) {
                $handle = fopen($url, 'rb', false, $context);
                
                if ($handle) {
                    while (!feof($handle)) {
                        echo fread($handle, 8192); // Stream in chunks
                        flush();
                    }
                    fclose($handle);
                } else {
                    Log::error('Failed to open video stream from URL: ' . $url);
                }
            }, 200, $responseHeaders);
            
        } catch (\Exception $e) {
            Log::error('Error proxying video: ' . $e->getMessage());
            return response()->json(['error' => 'Error fetching video: ' . $e->getMessage()], 500);
        }
    }





    

    public function cropVideo(Request $request): JsonResponse
    {
        // Validate the incoming request data for required video and crop parameters
        $validator = Validator::make($request->all(), [
            'video_url' => 'required|string',
            'video_id' => 'nullable|string',
            'crop_x' => 'required|integer|min:0',
            'crop_y' => 'required|integer|min:0',
            'crop_width' => 'required|integer|min:1',
            'crop_height' => 'required|integer|min:1',
            'video_width' => 'required|integer|min:1',
            'video_height' => 'required|integer|min:1',
        ]);

        // If validation fails, return error response with validation messages
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            // Initialize utility and model services for video processing and database operations
            $utilitiesService = new UtilitiesService();
            $videoService = new VideoService();
            
            // Retrieve validated data from the request
            $data = $validator->validated();
            
            // Prepare a temporary directory for storing the downloaded video
            $tempDir = storage_path('app/temp');
            if (!file_exists($tempDir)) {
                mkdir($tempDir, 0755, true);
            }
            
            // Generate a unique temporary filename for the original video
            $tempVideoName = 'original_' . time() . '.mp4';
            $tempVideoPath = $tempDir . '/' . $tempVideoName;
            
            // Download the video from the provided URL to the local temporary path
            try {
                $client = new \GuzzleHttp\Client();
                $client->get($data['video_url'], [
                    'sink' => $tempVideoPath,
                    'timeout' => 600,  // Set a 10 minute timeout for download
                    'connect_timeout' => 30
                ]);
            } catch (\Exception $e) {
                // Log and return error if video download fails
                Log::error("Failed to download video: " . $e->getMessage());
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to download video: ' . $e->getMessage()
                ], 500);
            }
      
            // Crop the video locally using the UtilitiesService and the provided crop parameters
            $result = $utilitiesService->cropVideo(
                $tempVideoPath, // Local path to the downloaded video
                $data['crop_x'],
                $data['crop_y'],
                $data['crop_width'],
                $data['crop_height'],
                $data['video_width'],
                $data['video_height']
            );
            
            // If cropping fails, log and return error response
            if (!$result) {
                Log::error("Failed to crop video");
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to crop video'
                ], 500);
            }
            // Initialize videoId variable
            // $videoId = null;
            
            // Use the provided video_id directly (could be string or integer)
            $videoId = $request->input('video_id');
            
           // Retrieve video information from the database using the video_id
            $video = $videoService->getVideoById($videoId, true);
            
            // Get the unique folder from the video meta data if available
            $uniqueFolder = $video['meta']['unique_folder'];
            
            // Prepare S3 filename for the cropped video using current timestamp
            $timestamp = time();
            $s3Filename = "{$timestamp}_cutted.mp4";
            
            // Prepare the S3 directory path using the unique folder
            $directory = "ekteb2/{$uniqueFolder}";
            

            $uploadResult = $utilitiesService->uploadToS3(
                storage_path($result['path']),
                $directory,
                $s3Filename,
                'video/mp4',
                true
            );
            
            // Update the cutted_url in the database for the given videoId
            $videoService->updateVideoInfo($videoId, ['cutted_url' => $uploadResult]);

            
            // Clean up the temporary video file after processing
            if (file_exists($tempVideoPath)) {
                try {
                    unlink($tempVideoPath);
                    Log::info("Deleted temporary file: {$tempVideoPath}");
                } catch (\Exception $e) {
                    Log::warning("Failed to delete temporary file: {$tempVideoPath} - " . $e->getMessage());
                }
            }
            
            // Return a successful response with the cropped video details and S3 path
            return response()->json([
                'success' => true,
                'message' => 'Video cropped and uploaded to S3 successfully',
                'cutted_url' => $uploadResult
            ]);


            
        } catch (\Exception $e) {
            // Log any unexpected errors and return a generic error response
            Log::error('Error in cropVideo: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'data' => $request->all()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Error processing video: ' . $e->getMessage()
            ], 500);
        }
    }
    




    /**
     * Add a chat message to a video
     *
     * @param Request $request
     * @param int $id Video ID
     * @return \Illuminate\Http\JsonResponse
     */
    public function addChatMessage(Request $request, $id)
    {
        try {
            $request->validate([
                'message' => 'required|string|max:1000',
            ]);
            
            $userId = Auth::id();
            $message = $request->input('message');
            
            $videoService = new VideoService();
            $success = $videoService->addChatMessage((int)$id, $userId, $message, 'text');
            
            if ($success) {
                // Get updated video data with chat messages
                $video = $videoService->getVideoById((int)$id, true);
                
                return response()->json([
                    'success' => true,
                    'messages' => $video['chat'] ?? []
                ]);
            }
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to add chat message'
            ], 500);
            
        } catch (\Exception $e) {
            Log::error('Error in addChatMessage', [
                'video_id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while processing your request'
            ], 500);
        }
    }
    

    /**
     * Upload an image to chat
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function chatUploadImage(Request $request, $id)
    {
        try {
            $request->validate([
                'image' => 'required|image|max:2048', // 2MB max
            ]);

            $videoService = new VideoService();
            $video = $videoService->getVideoById((int)$id, true);
            $uniqueFolder = $video['meta']['unique_folder'];
            
            $userId = Auth::id();
            $image = $request->file('image');
            
            // Generate unique filename
            $filename = uniqid() . '-' . time() . '.' . $image->getClientOriginalExtension();
            $directory = 'ekteb2/' . $uniqueFolder . '/chat';
            
            // Upload to S3
            $utilitiesService = new UtilitiesService();
            $s3Path = $utilitiesService->uploadToS3(
                $image->getPathname(),
                $directory,
                $filename,
                $image->getMimeType()
            );
            
            if (!$s3Path) {
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to upload image'
                ], 500);
            }
            
           
            $videoService = new VideoService();
            $success = $videoService->addChatMessage((int)$id, $userId, $s3Path, 'img');
            
            if ($success) {
                // Get updated video data with chat messages
                $video = $videoService->getVideoById((int)$id, true);
                
                return response()->json([
                    'success' => true,
                    'messages' => $video['chat'] ?? []
                ]);
            }
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to add image to chat'
            ], 500);
        } catch (\Exception $e) {
            Log::error('Error in chatUploadImage', [
                'video_id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while processing your request'
            ], 500);
        }
    }
        
    /**
     * Show a public sharing page for a video project
     *
     * @param int $id The project ID
     * @return \Inertia\Response
     */
    public function share($id)
    {
        $model = new VideoModel();
        $video = $model->getVideoById($id, true);
        
        if (!$video) {
            abort(404);
        }
        
        return Inertia::render('videos/share', [
            'video' => $video
        ]);
    }
    






    






















    







    ////////////////////////////////////////////////////////////
    // manual page functions
    ////////////////////////////////////////////////////////////




    // Go to Manual page
    // WE USE IT IN : FOR MANUAL PAGE IN web.php ROUTE
    public function manual(Request $request, $id): Response
    {
        $authId = Auth::id();

        $service = new VideoService();
        $video = $service->getVideoById($id, isAdmin($authId), $authId);

        // that means he reach to this page without permission
        if (!$video) {
            return $this->forbidden();
        }
        
        return Inertia::render('videos/manual', [
            'video' => $video
        ]);
    }



    // upload manual final files
    public function uploadManualMontageFiles(Request $request, int $id)
    {
        $videoService = new VideoService();

        try {
            // Collect files
            $files = [
                'final_video'  => $request->file('finalVideo'),
                'tiktok_video' => $request->file('tiktokVideo'),
                'srt_file'     => $request->file('srtFile'),
                'pr_file'      => $request->file('prFile'),
                'ps_file'      => $request->file('psFile'),
            ];
            $coverImages = $request->file('coverImages');

            // Upload via service
            $videoService->uploadFinalFiles($id, $files, $coverImages);

            return redirect()->route('videos.results', ['id' => $id])
                ->with('message', [
                    'type'       => 'success',
                    'titleKey'   => 'alerts.successTitle',
                    'messageKey' => 'alerts.uploadFilesSuccess',
                ]);

        } catch (\Exception $e) {
            Log::error('Error in manual files update', [
                'id'      => $id,
                'message' => $e->getMessage(),
            ]);

            return back()->with('error', 'An error occurred while uploading final files');
        }
    }

































    ////////////////////////////////////////////////////////////
    // social media share page functions
    ////////////////////////////////////////////////////////////




    

    // function to share the video to social media
    // WE USE IT IN : FOR RESULTS PAGE TO SHARE THE VIDEO TO SOCIAL MEDIA IN web.php ROUTE (stil working)
    public function socialMediaShare(Request $request, $id): Response
    {
        $authId = Auth::id();
        $videoId = (int) $id;

        if (!$videoId) {
            return redirect()->route('videos.index');
        }

        $videoService = new VideoService();
        $video = $videoService->getVideoById($videoId, isAdmin($authId), $authId);

        if (!$video) {
            return $this->forbidden();
        }
        
        $socialMediaService = new \App\Services\SocialMediaService(new \App\Models\SocialMediaModel());
        $socialMedia = $socialMediaService->getSocialMediaForPlatform($video['platform_id']);
        
        return Inertia::render('videos/social-media-share', [
            'video' => $video,
            'socialMedia' => $socialMedia
        ]);
    }
    







    public function publishToSocialMedia(Request $request): JsonResponse
    {
        try {
            // Validate required data
            $validatedData = $request->validate([
                'project_id' => 'required|integer',
                'title' => 'required|string',
                'description' => 'required|string',
                'post_date' => 'required|date_format:Y-m-d',
                'post_time' => 'required|date_format:H:i',
                'platforms' => 'required|array|min:1',
            ]);
            
            // Get video data to get the platform_id and final_video URL
            $videoService = new VideoService();
            $video = $videoService->getVideoById($validatedData['project_id'], true);
            
            if (!$video || empty($video['meta']['final_video'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Video not found or final video is not available'
                ], 404);
            }
            
            $finalVideoUrl = $video['meta']['final_video'];
            
            // Format datetime string
            $datetimeString = $validatedData['post_date'] . 'T' . $validatedData['post_time'] . ':00';
            
            // Track publishing results
            $results = [
                'success' => [],
                'failed' => []
            ];
            
            // Get social media data for this platform
            $socialMediaService = new \App\Services\SocialMediaService(new \App\Models\SocialMediaModel());
            $socialMedia = $socialMediaService->getSocialMediaForPlatform($video['platform_id']);
            
            if (!$socialMedia) {
                return response()->json([
                    'success' => false,
                    'message' => 'Social media configuration not found for this platform'
                ], 404);
            }
            
            // Process each platform
            foreach ($validatedData['platforms'] as $platformName => $platformId) {
                if (empty($platformId)) {
                    continue;
                }
                
                // Build request payload
                $payload = [
                    'text' => $validatedData['description'],
                    'publicationDate' => [
                        'dateTime' => $datetimeString,
                        'timezone' => 'Europe/Istanbul'
                    ],
                    'providers' => [
                        [
                            'network' => $platformName,
                            'id' => $platformId
                        ]
                    ],
                    'media' => [
                        $finalVideoUrl
                    ]
                ];
                
                // Add YouTube specific data if needed
                if ($platformName === 'youtube') {
                    $payload['youtubeData'] = [
                        'title' => $validatedData['title'],
                        'privacy' => 'PUBLIC',
                        'madeForKids' => false
                    ];
                }
                
                // Convert payload to JSON
                $jsonPayload = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
                
                // Initialize cURL request
                $ch = curl_init();
                
                // Set URL with user ID and brand ID
                $url = "https://app.metricool.com/api/v2/scheduler/posts?userId=3943310&blogId=" . $socialMedia->brand_id;
                
                // Set cURL options
                curl_setopt($ch, CURLOPT_URL, $url);
                curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                curl_setopt($ch, CURLOPT_POST, true);
                curl_setopt($ch, CURLOPT_POSTFIELDS, $jsonPayload);
                
                // Set headers
                $headers = [
                    'X-Mc-Auth: HEEQMYQHOIKTLFLQRQBHLOCJHVEMHRELIEJMUVJBKJGICPNXBWZYRTTPDHHUIRNB',
                    'Content-Type: application/json',
                    'Accept: application/json'
                ];
                curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
                
                // Execute the request
                $response = curl_exec($ch);
                $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
                $curlError = curl_errno($ch) ? curl_error($ch) : null;
                
                // Handle cURL errors
                if (curl_errno($ch)) {
                    $results['failed'][] = [
                        'platform' => $platformName,
                        'error' => curl_error($ch)
                    ];
                } else {
                    // Convert JSON response to array
                    $responseData = json_decode($response, true);
                    
                    // Determine success
                    if ($httpCode >= 200 && $httpCode < 300) {
                        $results['success'][] = [
                            'platform' => $platformName,
                            'response' => $responseData
                        ];
                    } else {
                        $results['failed'][] = [
                            'platform' => $platformName,
                            'error' => $responseData['message'] ?? 'Unknown error',
                            'http_code' => $httpCode
                        ];
                    }
                }
                
                // Close cURL session
                curl_close($ch);
                
                // Log the result in the database
                try {
                    // Check if social_media_posts table exists, create if not
                    if (!DB::getSchemaBuilder()->hasTable('social_media_posts')) {
                        DB::statement('CREATE TABLE social_media_posts (
                            id INT AUTO_INCREMENT PRIMARY KEY,
                            project_id INT NOT NULL,
                            platform VARCHAR(50) NOT NULL,
                            post_date DATETIME NOT NULL,
                            status VARCHAR(50) NOT NULL,
                            response_code VARCHAR(10),
                            response_message TEXT,
                            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                        )');
                    }
                    
                    // Insert log entry
                    DB::table('social_media_posts')->insert([
                        'project_id' => $validatedData['project_id'],
                        'platform' => $platformName,
                        'post_date' => now(),
                        'status' => ($httpCode >= 200 && $httpCode < 300) ? 'success' : 'failed',
                        'response_code' => $httpCode,
                        'response_message' => json_encode($responseData ?? []),
                        'created_at' => now()
                    ]);
                } catch (\Exception $e) {
                    Log::error("Error logging social media post result", [
                        'error' => $e->getMessage(),
                        'platform' => $platformName
                    ]);
                }
            }
            
            // Prepare final response
            $successCount = count($results['success']);
            $failedCount = count($results['failed']);
            $totalCount = $successCount + $failedCount;
            
            if ($successCount === $totalCount) {
                // Complete success
                return response()->json([
                    'success' => true,
                    'message' => 'Post scheduled successfully on all selected platforms',
                    'details' => $results
                ]);
            } elseif ($successCount > 0) {
                // Partial success
                return response()->json([
                    'success' => true,
                    'partial' => true,
                    'message' => "Post scheduled successfully on {$successCount} of {$totalCount} platforms",
                    'details' => $results
                ]);
            } else {
                // Complete failure
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to schedule post on any of the selected platforms',
                    'details' => $results
                ]);
            }
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Unexpected error: ' . $e->getMessage()
            ], 500);
        }
    }














   
    ////////////////////////////////////////////////////////////
    // forbidden page functions
    ////////////////////////////////////////////////////////////

    
    public function forbidden()
    {
        return Inertia::render('auth/forbidden');
    }







}