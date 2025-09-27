<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use App\Services\ProjectService;
use App\Services\UtilitiesService;
use Illuminate\Validation\ValidationException;

class ProjectController extends Controller
{
    protected $projectService;
    protected $utilitiesService;

    public function __construct(ProjectService $projectService, UtilitiesService $utilitiesService)
    {
        $this->projectService = $projectService;
        $this->utilitiesService = $utilitiesService;
    }

    /** Show projects list */
    public function index()
    {
        return Inertia::render('projects/index');
    }

    /** Show create project form */
    public function create()
    {
        $customers = $this->projectService->getCustomersForDropdown();
        return Inertia::render('projects/new', [
            'customers' => $customers
        ]);
    }

    /** Store new project */
    public function store(Request $request)
    {
        try {
            // Get current user ID
            $userId = auth()->id();
            
            if (!$userId) {
                return redirect()->back()->withInput()->with('message', [
                    'type' => 'error',
                    'text' => 'User authentication required',
                    'key' => 'messages.error.authRequired'
                ]);
            }
            
            // Create the project using service
            $result = $this->projectService->createProject($request->all(), $userId);
            
            if ($result) {
                return redirect()->route('projects.index')->with('message', [
                    'type' => 'success',
                    'text' => 'Project submitted successfully',
                    'key' => 'messages.success.projectCreated'
                ]);
            } else {
                return redirect()->back()->withInput()->with('message', [
                    'type' => 'error',
                    'text' => 'Failed to create project',
                    'key' => 'messages.error.projectCreateFailed'
                ]);
            }
        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
            return redirect()->back()->withInput()->with('message', [
                'type' => 'error',
                'text' => 'An error occurred: ' . $e->getMessage(),
                'key' => 'messages.error.generalError'
            ]);
        }
    }

    /** Fetch video duration from external API */
    public function fetchVideoDuration(Request $request)
    {
        set_time_limit(120); // Increase execution time
        $url = $request->query('url');
        
        $result = $this->utilitiesService->fetchVideoDuration($url);
        
        if (isset($result['error'])) {
            return response()->json(['error' => $result['error']], $result['status']);
        }

        // Handle case where only 'len' is returned
        if (isset($result['len'])) {
            return response()->json(['len' => $result['len']]);
        }
        
        return response()->json(['error' => 'Unexpected response format'], 500);
    }
}