<?php

namespace App\Services;

use App\Models\TaskModel;
use Illuminate\Support\Facades\Auth;

class TaskService
{
    protected $taskModel;
    protected $utilitiesService;

    public function __construct(TaskModel $taskModel, UtilitiesService $utilitiesService)
    {
        $this->taskModel = $taskModel;
        $this->utilitiesService = $utilitiesService;
    }

    /**
     * Store a new task
     * 
     * @param array $data Task data validated from the controller
     * @return array Response with status and message
     */
    public function store(array $data)
    {
        try {
            // Add user ID to data
            $data['user_id'] = Auth::id();
            
            // Process uploaded files if present
            if (isset($data['files']) && !empty($data['files'])) {
                $uploadedFiles = [];
                
                foreach ($data['files'] as $file) {
                    // Generate unique filename with timestamp
                    $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                    
                    // Upload to S3
                    $uploadedUrl = $this->utilitiesService->uploadToS3(
                        $file->getRealPath(),
                        'ekteb2/tasks',
                        $filename,
                        $file->getMimeType(),
                        true
                    );
                    
                    if ($uploadedUrl) {
                        $uploadedFiles[] = [
                            'url' => $uploadedUrl,
                            'name' => $file->getClientOriginalName(),
                            'type' => $file->getMimeType()
                        ];
                    }
                }
                
                // Replace file objects with uploaded file data
                $data['files'] = $uploadedFiles;
            }
            
            // Store task in the database
            $taskId = $this->taskModel->store($data);
            
            if ($taskId) {
                return [
                    'success' => true,
                    'message' => 'Task created successfully',
                    'task_id' => $taskId
                ];
            } else {
                return [
                    'success' => false,
                    'message' => 'Failed to create task'
                ];
            }
        } catch (\Exception $e) {
            \Log::error('Error in TaskService::store', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'message' => 'An error occurred while creating the task'
            ];
        }
    }
    
    /**
     * Get platforms that support tasks
     * 
     * @return array Array of platforms
     */
    public function getPlatformsTasks()
    {
        return $this->taskModel->getPlatformsTasks();
    }
    
    /**
     * Get employees (users with is_admin = 2)
     * 
     * @return array Array of employees
     */
    public function getEmployees()
    {
        return $this->taskModel->getEmployees();
    }
    
    /**
     * Get paginated tasks
     * 
     * @param int $page Current page number
     * @param int $perPage Number of items per page
     * @return array Array with tasks data and pagination info
     */
    public function getTasks($page = 1, $perPage = 10)
    {
        return $this->taskModel->getTasks($page, $perPage);
    }

    /**
     * Get task by ID with all details
     * 
     * @param int $id Task ID
     * @return array|null Task data or null if not found
     */
    public function getTaskById($id)
    {
        return $this->taskModel->getTaskById($id);
    }

    /**
     * Delete a task
     * 
     * @param int $id Task ID
     * @return array Response with status and message
     */
    public function deleteTask($id)
    {
        try {
            $result = $this->taskModel->deleteTask($id);
            
            if ($result) {
                return [
                    'success' => true,
                    'message' => 'Task deleted successfully'
                ];
            } else {
                return [
                    'success' => false,
                    'message' => 'Failed to delete task'
                ];
            }
        } catch (\Exception $e) {
            \Log::error('Error in TaskService::deleteTask', [
                'id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'message' => 'An error occurred while deleting the task'
            ];
        }
    }

    /**
     * Update task status
     * 
     * @param int $id Task ID
     * @param int $status New status (0-3)
     * @return array Response with status and message
     */
    public function updateTaskStatus($id, $status)
    {
        try {
            $result = $this->taskModel->updateStatus($id, $status);
            
            if ($result) {
                return [
                    'success' => true,
                    'message' => 'Task status updated successfully'
                ];
            } else {
                return [
                    'success' => false,
                    'message' => 'Failed to update task status'
                ];
            }
        } catch (\Exception $e) {
            \Log::error('Error in TaskService::updateTaskStatus', [
                'id' => $id,
                'status' => $status,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'message' => 'An error occurred while updating the task status'
            ];
        }
    }

    /**
     * Add files to a task
     * 
     * @param int $id Task ID
     * @param array $files Uploaded files
     * @return array Response with status and message
     */
    public function addFilesToTask($id, $files)
    {
        try {
            // Get current task
            $task = $this->taskModel->getTaskById($id);
            
            if (!$task) {
                return [
                    'success' => false,
                    'message' => 'Task not found'
                ];
            }
            
            // Create unique folder for this task
            $folderPath = 'ekteb2/tasks/' . $id . '_' . time();
            $uploadedFiles = [];
            
            foreach ($files as $file) {
                // Generate unique filename with timestamp
                $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                
                // Upload to S3
                $uploadedUrl = $this->utilitiesService->uploadToS3(
                    $file->getRealPath(),
                    $folderPath,
                    $filename,
                    $file->getMimeType(),
                    true
                );
                
                if ($uploadedUrl) {
                    $uploadedFiles[] = [
                        'url' => $uploadedUrl,
                        'name' => $file->getClientOriginalName(),
                        'type' => $file->getMimeType(),
                        'uploaded_at' => now()->toDateTimeString()
                    ];
                }
            }
            
            // Update the task's files field
            $result = $this->taskModel->addFilesToTask($id, $uploadedFiles);
            
            if ($result) {
                return [
                    'success' => true,
                    'message' => 'Files added successfully',
                    'files' => $uploadedFiles
                ];
            } else {
                return [
                    'success' => false,
                    'message' => 'Failed to add files to task'
                ];
            }
        } catch (\Exception $e) {
            \Log::error('Error in TaskService::addFilesToTask', [
                'id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'message' => 'An error occurred while adding files to the task'
            ];
        }
    }

    /**
     * Add a chat message to the task
     * 
     * @param int $id Task ID
     * @param string $message Message content
     * @return array Response with status and message
     */
    public function addChatMessage($id, $message)
    {
        try {
            // Get current task
            $task = $this->taskModel->getTaskById($id);
            
            if (!$task) {
                return [
                    'success' => false,
                    'message' => 'Task not found'
                ];
            }
            
            // Prepare chat message
            $chatMessage = [
                'user_id' => Auth::id(),
                'user_name' => Auth::user()->name,
                'message' => $message,
                'timestamp' => now()->toDateTimeString()
            ];
            
            // Add message to task's chat
            $result = $this->taskModel->addChatMessage($id, $chatMessage);
            
            if ($result) {
                return [
                    'success' => true,
                    'message' => 'Chat message added successfully',
                    'chat_message' => $chatMessage
                ];
            } else {
                return [
                    'success' => false,
                    'message' => 'Failed to add chat message'
                ];
            }
        } catch (\Exception $e) {
            \Log::error('Error in TaskService::addChatMessage', [
                'id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'message' => 'An error occurred while adding chat message'
            ];
        }
    }

    /**
     * Update final files for a task
     * 
     * @param int $id Task ID
     * @param array $files Uploaded files array
     * @return array Response with status and message
     */
    public function updateFinalFiles($id, $files)
    {
        try {
            // Get current task
            $task = $this->taskModel->getTaskById($id);
            
            if (!$task) {
                return [
                    'success' => false,
                    'message' => 'Task not found'
                ];
            }
            
            // Process uploaded files
            $finalFiles = [];
            $folderPath = 'ekteb2/tasks/' . $id . '_final_' . time();
            
            // Process final_video if present
            if (isset($files['finalVideo']) && $files['finalVideo']) {
                $file = $files['finalVideo'];
                $filename = 'final_video_' . time() . '.' . $file->getClientOriginalExtension();
                $uploadedUrl = $this->utilitiesService->uploadToS3(
                    $file->getRealPath(),
                    $folderPath,
                    $filename,
                    $file->getMimeType(),
                    true
                );
                
                if ($uploadedUrl) {
                    $finalFiles['final_video'] = [
                        'url' => $uploadedUrl,
                        'name' => $file->getClientOriginalName(),
                        'type' => $file->getMimeType(),
                        'uploaded_at' => now()->toDateTimeString()
                    ];
                }
            }
            
            // Process tiktok_video if present
            if (isset($files['tiktokVideo']) && $files['tiktokVideo']) {
                $file = $files['tiktokVideo'];
                $filename = 'tiktok_video_' . time() . '.' . $file->getClientOriginalExtension();
                $uploadedUrl = $this->utilitiesService->uploadToS3(
                    $file->getRealPath(),
                    $folderPath,
                    $filename,
                    $file->getMimeType(),
                    true
                );
                
                if ($uploadedUrl) {
                    $finalFiles['tiktok_video'] = [
                        'url' => $uploadedUrl,
                        'name' => $file->getClientOriginalName(),
                        'type' => $file->getMimeType(),
                        'uploaded_at' => now()->toDateTimeString()
                    ];
                }
            }
            
            // Process srt_file if present
            if (isset($files['srtFile']) && $files['srtFile']) {
                $file = $files['srtFile'];
                $filename = 'srt_file_' . time() . '.' . $file->getClientOriginalExtension();
                $uploadedUrl = $this->utilitiesService->uploadToS3(
                    $file->getRealPath(),
                    $folderPath,
                    $filename,
                    $file->getMimeType(),
                    true
                );
                
                if ($uploadedUrl) {
                    $finalFiles['srt_file'] = [
                        'url' => $uploadedUrl,
                        'name' => $file->getClientOriginalName(),
                        'type' => $file->getMimeType(),
                        'uploaded_at' => now()->toDateTimeString()
                    ];
                }
            }
            
            // Process pr_file if present
            if (isset($files['prFile']) && $files['prFile']) {
                $file = $files['prFile'];
                $filename = 'pr_file_' . time() . '.' . $file->getClientOriginalExtension();
                $uploadedUrl = $this->utilitiesService->uploadToS3(
                    $file->getRealPath(),
                    $folderPath,
                    $filename,
                    $file->getMimeType(),
                    true
                );
                
                if ($uploadedUrl) {
                    $finalFiles['pr_file'] = [
                        'url' => $uploadedUrl,
                        'name' => $file->getClientOriginalName(),
                        'type' => $file->getMimeType(),
                        'uploaded_at' => now()->toDateTimeString()
                    ];
                }
            }
            
            // Process ps_file if present
            if (isset($files['psFile']) && $files['psFile']) {
                $file = $files['psFile'];
                $filename = 'ps_file_' . time() . '.' . $file->getClientOriginalExtension();
                $uploadedUrl = $this->utilitiesService->uploadToS3(
                    $file->getRealPath(),
                    $folderPath,
                    $filename,
                    $file->getMimeType(),
                    true
                );
                
                if ($uploadedUrl) {
                    $finalFiles['ps_file'] = [
                        'url' => $uploadedUrl,
                        'name' => $file->getClientOriginalName(),
                        'type' => $file->getMimeType(),
                        'uploaded_at' => now()->toDateTimeString()
                    ];
                }
            }
            
            // Process cover images if present
            if (isset($files['coverImages']) && !empty($files['coverImages'])) {
                $coverImages = [];
                $index = 1;
                
                foreach ($files['coverImages'] as $file) {
                    $filename = 'cover_' . $index . '_' . time() . '.' . $file->getClientOriginalExtension();
                    $uploadedUrl = $this->utilitiesService->uploadToS3(
                        $file->getRealPath(),
                        $folderPath,
                        $filename,
                        $file->getMimeType(),
                        true
                    );
                    
                    if ($uploadedUrl) {
                        $coverImages[$index] = [
                            'url' => $uploadedUrl,
                            'name' => $file->getClientOriginalName(),
                            'type' => $file->getMimeType(),
                            'uploaded_at' => now()->toDateTimeString()
                        ];
                        $index++;
                    }
                }
                
                if (!empty($coverImages)) {
                    $finalFiles['final_covers'] = $coverImages;
                }
            }
            
            // Update task's final_files field
            $result = $this->taskModel->updateFinalFiles($id, $finalFiles);
            
            if ($result) {
                return [
                    'success' => true,
                    'message' => 'Final files updated successfully',
                    'final_files' => $finalFiles
                ];
            } else {
                return [
                    'success' => false,
                    'message' => 'Failed to update final files'
                ];
            }
        } catch (\Exception $e) {
            \Log::error('Error in TaskService::updateFinalFiles', [
                'id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'message' => 'An error occurred while updating final files'
            ];
        }
    }
}
