<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class TaskModel
{
    /**
     * Store a new task record in the database
     * 
     * @param array $data Task data including title, platform_id, description, files, employees
     * @return int|bool ID of the inserted record or false on failure
     */
    public function store(array $data)
    {
        try {
            // Ensure required fields are present
            $title = $data['title'] ?? null;
            $platformId = $data['platform_id'] ?? null;
            $userId = $data['user_id'] ?? null;
            $description = $data['description'] ?? null;
            $files = isset($data['files']) ? json_encode($data['files']) : null;
            $employees = isset($data['employees']) ? json_encode($data['employees']) : null;
            
            // Default status is 0 (Draft)
            $status = 0;
            
            // Insert record using raw SQL
            $sql = "INSERT INTO tasks (title, platform_id, user_id, status, description, files, employees, created_at, updated_at) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())";
            
            $result = DB::insert(
                $sql, 
                [$title, $platformId, $userId, $status, $description, $files, $employees]
            );
            
            if ($result) {
                return DB::getPdo()->lastInsertId();
            }
            
            return false;
        } catch (\Exception $e) {
            \Log::error('Error storing task', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return false;
        }
    }
    
    /**
     * Get platforms that support tasks
     * 
     * @return array Array of platforms with id and name
     */
    public function getPlatformsTasks()
    {
        try {
            $sql = "SELECT id, name FROM platforms WHERE JSON_EXTRACT(meta, '$.tasks') = 1";
            return DB::select($sql);
        } catch (\Exception $e) {
            \Log::error('Error fetching platforms for tasks', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return [];
        }
    }
    
    /**
     * Get employees (users with is_admin = 2)
     * 
     * @return array Array of employees with id and name
     */
    public function getEmployees()
    {
        try {
            $sql = "SELECT id, name FROM users WHERE is_admin = 2";
            return DB::select($sql);
        } catch (\Exception $e) {
            \Log::error('Error fetching employees', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return [];
        }
    }
    
    /**
     * Get paginated tasks with related information
     * 
     * @param int $page Current page number
     * @param int $perPage Number of items per page
     * @return array Array with 'data' (tasks), 'total' (total count) and pagination info
     */
    public function getTasks($page = 1, $perPage = 10)
    {
        try {
            // Calculate offset
            $offset = ($page - 1) * $perPage;
            
            // Get total count
            $countSql = "SELECT COUNT(*) as total FROM tasks";
            $totalResult = DB::select($countSql);
            $total = $totalResult[0]->total ?? 0;
            
            // Fetch tasks with platforms and users data
            $sql = "
                SELECT 
                    t.id,
                    t.status,
                    t.title,
                    p.name as platform_name,
                    u.name as user_name,
                    t.employees,
                    DATE_FORMAT(t.created_at, '%Y-%m-%d') as created_at
                FROM 
                    tasks t
                LEFT JOIN 
                    platforms p ON t.platform_id = p.id
                LEFT JOIN 
                    users u ON t.user_id = u.id
                ORDER BY 
                    t.created_at DESC
                LIMIT ? OFFSET ?
            ";
            
            $tasks = DB::select($sql, [$perPage, $offset]);
            
            // Process tasks to format employees and status
            foreach ($tasks as &$task) {
                // Set status key
                switch ($task->status) {
                    case 0:
                        $task->status_key = 'draft';
                        break;
                    case 1:
                        $task->status_key = 'processing';
                        break;
                    case 2:
                        $task->status_key = 'quality_check';
                        break;
                    case 3:
                        $task->status_key = 'delivered';
                        break;
                    default:
                        $task->status_key = 'unknown';
                }
                
                // Format employees
                if ($task->employees) {
                    $employeeIds = json_decode($task->employees);
                    if (is_array($employeeIds)) {
                        // Fetch employee names
                        $placeholders = implode(',', array_fill(0, count($employeeIds), '?'));
                        $employeesSql = "SELECT name FROM users WHERE id IN ($placeholders)";
                        $employeesResult = DB::select($employeesSql, $employeeIds);
                        
                        // Extract names
                        $employeeNames = array_map(function($employee) {
                            return $employee->name;
                        }, $employeesResult);
                        
                        $task->employee_names = $employeeNames;
                    } else {
                        $task->employee_names = [];
                    }
                } else {
                    $task->employee_names = [];
                }
            }
            
            // Calculate pagination info
            $lastPage = ceil($total / $perPage);
            
            return [
                'data' => $tasks,
                'total' => $total,
                'per_page' => $perPage,
                'current_page' => $page,
                'last_page' => $lastPage
            ];
        } catch (\Exception $e) {
            \Log::error('Error fetching tasks', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'page' => $page,
                'per_page' => $perPage
            ]);
            return [
                'data' => [],
                'total' => 0,
                'per_page' => $perPage,
                'current_page' => $page,
                'last_page' => 1
            ];
        }
    }

    /**
     * Get task by ID with all details
     * 
     * @param int $id Task ID
     * @return array|null Task data or null if not found
     */
    public function getTaskById($id)
    {
        try {
            $sql = "
                SELECT 
                    t.id,
                    t.status,
                    t.title,
                    t.description,
                    t.platform_id,
                    p.name as platform_name,
                    t.user_id,
                    u.name as user_name,
                    t.employees,
                    t.files,
                    t.final_files,
                    t.chat,
                    DATE_FORMAT(t.created_at, '%Y-%m-%d') as created_date,
                    t.created_at,
                    t.updated_at
                FROM 
                    tasks t
                LEFT JOIN 
                    platforms p ON t.platform_id = p.id
                LEFT JOIN 
                    users u ON t.user_id = u.id
                WHERE 
                    t.id = ?
            ";
            
            $result = DB::select($sql, [$id]);
            
            if (empty($result)) {
                return null;
            }
            
            $task = $result[0];
            
            // Set status key
            switch ($task->status) {
                case 0:
                    $task->status_key = 'draft';
                    break;
                case 1:
                    $task->status_key = 'processing';
                    break;
                case 2:
                    $task->status_key = 'quality_check';
                    break;
                case 3:
                    $task->status_key = 'delivered';
                    break;
                default:
                    $task->status_key = 'unknown';
            }
            
            // Process employees
            if ($task->employees) {
                $employeeIds = json_decode($task->employees);
                if (is_array($employeeIds)) {
                    // Fetch employee details
                    $placeholders = implode(',', array_fill(0, count($employeeIds), '?'));
                    $employeesSql = "SELECT id, name FROM users WHERE id IN ($placeholders)";
                    $employeesResult = DB::select($employeesSql, $employeeIds);
                    
                    $task->employee_details = $employeesResult;
                } else {
                    $task->employee_details = [];
                }
            } else {
                $task->employee_details = [];
            }
            
            // Decode JSON fields
            $task->files = json_decode($task->files, true) ?: [];
            $task->chat = json_decode($task->chat, true) ?: [];
            $task->employees = json_decode($task->employees, true) ?: [];
            
            // Decode and simplify final_files structure
            $finalFilesData = json_decode($task->final_files, true) ?: [];
            $simplifiedFinalFiles = [];
            
            // Add AWS_S3_BASE_URL prefix to file URLs
            $awsS3BaseUrl = env('AWS_S3_BASE_URL', '');
            
            // Process files
            foreach ($task->files as &$file) {
                if (isset($file['url']) && !empty($file['url']) && strpos($file['url'], 'http') !== 0) {
                    $file['url'] = $awsS3BaseUrl . ltrim($file['url'], '/');
                }
            }
            
            // Process and simplify final_files
            foreach ($finalFilesData as $key => $fileData) {
                if ($key === 'final_covers' && is_array($fileData)) {
                    // Handle final_covers as a special case - keep as array
                    $coverFiles = [];
                    foreach ($fileData as $coverId => $coverData) {
                        if (isset($coverData['url'])) {
                            $url = $coverData['url'];
                            if (strpos($url, 'http') !== 0) {
                                $url = $awsS3BaseUrl . ltrim($url, '/');
                            }
                            $coverFiles[] = [
                                'url' => $url,
                                'name' => $coverData['name'] ?? ''
                            ];
                        }
                    }
                    $simplifiedFinalFiles['final_covers'] = $coverFiles;
                } else if (isset($fileData['url'])) {
                    // For other files, just add the URL directly
                    $url = $fileData['url'];
                    if (strpos($url, 'http') !== 0) {
                        $url = $awsS3BaseUrl . ltrim($url, '/');
                    }
                    $simplifiedFinalFiles[$key] = [
                        'url' => $url,
                        'name' => $fileData['name'] ?? ''
                    ];
                }
            }
            
            $task->final_files = $simplifiedFinalFiles;
            
            return $task;
        } catch (\Exception $e) {
            \Log::error('Error fetching task details', [
                'id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return null;
        }
    }

    /**
     * Delete a task
     * 
     * @param int $id Task ID
     * @return bool True on success, false on failure
     */
    public function deleteTask($id)
    {
        try {
            $sql = "DELETE FROM tasks WHERE id = ?";
            return DB::delete($sql, [$id]) > 0;
        } catch (\Exception $e) {
            \Log::error('Error deleting task', [
                'id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return false;
        }
    }

    /**
     * Update task status
     * 
     * @param int $id Task ID
     * @param int $status New status (0-3)
     * @return bool True on success, false on failure
     */
    public function updateStatus($id, $status)
    {
        try {
            $sql = "UPDATE tasks SET status = ?, updated_at = NOW() WHERE id = ?";
            return DB::update($sql, [$status, $id]) > 0;
        } catch (\Exception $e) {
            \Log::error('Error updating task status', [
                'id' => $id,
                'status' => $status,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return false;
        }
    }

    /**
     * Add files to a task
     * 
     * @param int $id Task ID
     * @param array $newFiles Array of file data
     * @return bool True on success, false on failure
     */
    public function addFilesToTask($id, array $newFiles)
    {
        try {
            // Get current files
            $taskSql = "SELECT files FROM tasks WHERE id = ?";
            $taskResult = DB::select($taskSql, [$id]);
            
            if (empty($taskResult)) {
                return false;
            }
            
            $currentFiles = json_decode($taskResult[0]->files, true) ?: [];
            
            // Remove AWS_S3_BASE_URL from new files if it exists
            $awsS3BaseUrl = env('AWS_S3_BASE_URL', '');
            if (!empty($awsS3BaseUrl)) {
                foreach ($newFiles as &$file) {
                    if (isset($file['url']) && !empty($file['url'])) {
                        $file['url'] = str_replace($awsS3BaseUrl . '/', '', $file['url']);
                    }
                }
            }
            
            // Merge with new files
            $allFiles = array_merge($currentFiles, $newFiles);
            
            // Update task
            $updateSql = "UPDATE tasks SET files = ?, updated_at = NOW() WHERE id = ?";
            return DB::update($updateSql, [json_encode($allFiles), $id]) > 0;
        } catch (\Exception $e) {
            \Log::error('Error adding files to task', [
                'id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return false;
        }
    }

    /**
     * Add a chat message to a task
     * 
     * @param int $id Task ID
     * @param array $message Message data
     * @return bool True on success, false on failure
     */
    public function addChatMessage($id, array $message)
    {
        try {
            // Get current chat
            $taskSql = "SELECT chat FROM tasks WHERE id = ?";
            $taskResult = DB::select($taskSql, [$id]);
            
            if (empty($taskResult)) {
                return false;
            }
            
            $currentChat = json_decode($taskResult[0]->chat, true) ?: [];
            
            // Add new message
            $currentChat[] = $message;
            
            // Update task
            $updateSql = "UPDATE tasks SET chat = ?, updated_at = NOW() WHERE id = ?";
            return DB::update($updateSql, [json_encode($currentChat), $id]) > 0;
        } catch (\Exception $e) {
            \Log::error('Error adding chat message to task', [
                'id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return false;
        }
    }

    /**
     * Update final files for a task
     * 
     * @param int $id Task ID
     * @param array $finalFiles Array containing final file data
     * @return bool True on success, false on failure
     */
    public function updateFinalFiles($id, array $finalFiles)
    {
        try {
            // Get current final files
            $taskSql = "SELECT final_files FROM tasks WHERE id = ?";
            $taskResult = DB::select($taskSql, [$id]);
            
            if (empty($taskResult)) {
                return false;
            }
            
            $currentFinalFiles = json_decode($taskResult[0]->final_files, true) ?: [];
            
            // Merge with new files, preserving existing structure
            foreach ($finalFiles as $key => $value) {
                $currentFinalFiles[$key] = $value;
            }
            
            // Update task
            $updateSql = "UPDATE tasks SET final_files = ?, updated_at = NOW() WHERE id = ?";
            return DB::update($updateSql, [json_encode($currentFinalFiles), $id]) > 0;
        } catch (\Exception $e) {
            \Log::error('Error updating final files for task', [
                'id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return false;
        }
    }
}
