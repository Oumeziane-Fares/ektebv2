<?php

namespace App\Http\Controllers;

use App\Services\TaskService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class TaskController extends Controller
{
    protected $taskService;

    public function __construct(TaskService $taskService)
    {
        $this->taskService = $taskService;
    }

    /**
     * Display task creation form
     * 
     * @return \Inertia\Response
     */
    public function create()
    {
        $platforms = $this->taskService->getPlatformsTasks();
        $employees = $this->taskService->getEmployees();
        
        return Inertia::render('tasks/create', [
            'platforms' => $platforms,
            'employees' => $employees
        ]);
    }

    /**
     * Store a new task
     * 
     * @param Request $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function store(Request $request)
    {
        // Validate input
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:500',
            'platform_id' => 'required|integer|exists:platforms,id',
            'employees' => 'required|array',
            'employees.*' => 'integer|exists:users,id',
            'description' => 'nullable|string',
            'files' => 'nullable|array',
            'files.*' => 'file'
        ]);
        
        if ($validator->fails()) {
            return back()->withErrors($validator)->withInput();
        }
        
        // Process the validated data
        $result = $this->taskService->store($validator->validated());
        
        if ($result['success']) {
            return redirect()->route('tasks.index')->with('success', 'Task created successfully');
        } else {
            return back()->with('error', $result['message'])->withInput();
        }
    }

    /**
     * Display tasks listing page
     * 
     * @param Request $request
     * @return \Inertia\Response
     */
    public function index(Request $request)
    {
        $page = $request->input('page', 1);
        $perPage = $request->input('per_page', 10);
        
        $tasks = $this->taskService->getTasks($page, $perPage);
        
        return Inertia::render('tasks/index', [
            'tasks' => $tasks
        ]);
    }

    /**
     * Display task details
     * 
     * @param int $id
     * @return \Inertia\Response
     */
    public function show($id)
    {
        $task = $this->taskService->getTaskById($id);
        
        return Inertia::render('tasks/details', [
            'task' => $task
        ]);
    }

    /**
     * Delete a task
     * 
     * @param int $id
     * @return \Illuminate\Http\RedirectResponse
     */
    public function destroy($id)
    {
        $result = $this->taskService->deleteTask($id);
        
        if ($result['success']) {
            return redirect()->route('tasks.index')->with('success', 'Task deleted successfully');
        } else {
            return back()->with('error', $result['message']);
        }
    }

    /**
     * Update task status
     * 
     * @param Request $request
     * @param int $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|integer|min:0|max:3',
        ]);
        
        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()->first()], 422);
        }
        
        $result = $this->taskService->updateTaskStatus($id, $request->status);
        
        return response()->json($result);
    }

    /**
     * Add files to a task
     * 
     * @param Request $request
     * @param int $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function addFiles(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'files' => 'required|array',
            'files.*' => 'file',
        ]);
        
        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()->first()], 422);
        }
        
        $result = $this->taskService->addFilesToTask($id, $request->file('files'));
        
        return response()->json($result);
    }

    /**
     * Add chat message to task
     * 
     * @param Request $request
     * @param int $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function addChatMessage(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'message' => 'required|string|max:1000',
        ]);
        
        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()->first()], 422);
        }
        
        $result = $this->taskService->addChatMessage($id, $request->message);
        
        return response()->json($result);
    }

    /**
     * Show upload form for final files
     * 
     * @param int $id
     * @return \Inertia\Response
     */
    public function upload($id)
    {
        $task = $this->taskService->getTaskById($id);
        
        if (!$task) {
            return redirect()->route('tasks.index')->with('error', 'Task not found');
        }
        
        return Inertia::render('tasks/upload', [
            'task' => $task
        ]);
    }

    /**
     * Update final files for a task
     * 
     * @param Request $request
     * @param int $id
     * @return \Illuminate\Http\RedirectResponse
     */
    public function updateFinalFiles(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'finalVideo' => 'nullable|file|mimes:mp4,mov,avi,wmv',
            'tiktokVideo' => 'nullable|file|mimes:mp4,mov,avi,wmv',
            'srtFile' => 'nullable|file|mimes:srt,txt',
            'prFile' => 'nullable|file',
            'psFile' => 'nullable|file',
            'coverImages' => 'nullable|array',
            'coverImages.*' => 'file|image|mimes:jpeg,png,jpg,gif'
        ]);
        
        if ($validator->fails()) {
            return redirect()->back()->withErrors($validator)->withInput();
        }
        
        $result = $this->taskService->updateFinalFiles($id, $request->allFiles());
        
        if ($result['success']) {
            return redirect()->route('tasks.show', $id)->with('success', 'Final files updated successfully');
        } else {
            return redirect()->back()->with('error', $result['message'])->withInput();
        }
    }
}
