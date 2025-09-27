<?php

namespace App\Http\Controllers;

use App\Jobs\VideoFeedCreate;
use App\Services\VideoFeedService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class VideoFeedController extends Controller
{
    protected $videoFeedService;
    
    /**
     * Create a new controller instance.
     *
     * @param VideoFeedService $videoFeedService
     * @return void
     */
    public function __construct(VideoFeedService $videoFeedService)
    {
        $this->videoFeedService = $videoFeedService;
    }
    
    /**
     * Display the video feed creation form
     *
     * @return \Illuminate\Http\Response
     */
    public function create()
    {
        return Inertia::render('videos/feed/create');
    }


    /**
     * Display the video feed index page
     *
     * @param Request $request
     * @return \Illuminate\Http\Response
     */
    public function index(Request $request)
    {
        return Inertia::render('videos/feed/index');
    }

    /**
     * Display the video feed control page
     *
     * @param Request $request
     * @return \Illuminate\Http\Response
     */
    public function control(Request $request)
    {
        // Default to page 1 if not provided
        $page = $request->input('page', 1);
        
        return Inertia::render('videos/feed/control');
    }
    
    /**
     * Get paginated video feed records for the control page
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getFeeds(Request $request)
    {
        try {
            $page = (int) $request->input('page', 1);
            $perPage = (int) $request->input('per_page', 50);
            
            $results = $this->videoFeedService->getPaginatedFeeds($page, $perPage);
            
            return response()->json($results);
        } catch (\Exception $e) {
            Log::error('Error fetching video feeds', [
                'error' => $e->getMessage()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while fetching video feeds'
            ], 500);
        }
    }
    
    /**
     * Update video feed records
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function updateFeeds(Request $request)
    {
        try {
            $records = $request->input('records', []);
            
            if (empty($records)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No records provided'
                ], 422);
            }
            
            $results = $this->videoFeedService->updateFeeds($records);
            
            return response()->json([
                'success' => true,
                'results' => $results
            ]);
        } catch (\Exception $e) {
            Log::error('Error updating video feeds', [
                'error' => $e->getMessage()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while updating video feeds'
            ], 500);
        }
    }
    
    /**
     * Delete video feed records
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function deleteFeeds(Request $request)
    {
        try {
            $ids = $request->input('ids', []);
            
            if (empty($ids)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No record IDs provided'
                ], 422);
            }
            
            $count = $this->videoFeedService->deleteFeeds($ids);
            
            return response()->json([
                'success' => true,
                'count' => $count,
                'message' => "{$count} records deleted successfully"
            ]);
        } catch (\Exception $e) {
            Log::error('Error deleting video feeds', [
                'error' => $e->getMessage(),
                'ids' => $request->input('ids', [])
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while deleting video feeds'
            ], 500);
        }
    }

    /**
     * Handle the bulk video feed creation
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        try {
            // Validate the request
            $request->validate([
                'links' => 'required|string'
            ]);
            
            $rawLinks = $request->input('links');
            $links = $this->parseLinks($rawLinks);
            
            if (empty($links)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No valid links found'
                ], 422);
            }
            
            $count = count($links);
            $validCount = 0;
            
            // Process each link and dispatch a job
            foreach ($links as $link) {
                // التحقق من URL باستخدام دالة PHP الأساسية
                if (!filter_var($link, FILTER_VALIDATE_URL)) {
                    continue;
                }
                
                // Dispatch a job to process the video feed
                VideoFeedCreate::dispatch($link);
                $validCount++;
            }
            
            Log::info('Bulk video feed creation initiated', [
                'total_links' => $count,
                'valid_links' => $validCount
            ]);
            
            return response()->json([
                'success' => true,
                'message' => "{$validCount} videos have been queued for processing",
                'total' => $count,
                'valid' => $validCount
            ]);
            
        } catch (\Exception $e) {
            Log::error('Error in video feed creation', [
                'error' => $e->getMessage()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while processing your request'
            ], 500);
        }
    }
    
    /**
     * Parse the raw links from textarea
     *
     * @param string $rawLinks
     * @return array
     */
    private function parseLinks(string $rawLinks): array
    {
        $links = explode("\n", $rawLinks);
        
        // Remove empty lines and trim spaces
        $links = array_map('trim', $links);
        $links = array_filter($links, function($link) {
            return !empty($link);
        });
        
        return array_values($links);
    }
}
