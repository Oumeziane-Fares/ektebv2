<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectModel extends Model
{
    // Table name
    protected $table = 'projects';

    // Mass assignable fields
    protected $fillable = [
        'user_id',
        'customer_id',
        'original_lang',
        'source',
        'date',
        'location',
        'start_time',
        'end_time',
        'source_url',
        'need_cut',
        'need_analyze',
        'need_translate',
        'need_metadata'
    ];

    /**
     * Get customers (users with is_customer = 1) for dropdown
     * 
     * @return array
     */
    public static function getCustomersForDropdown()
    {
        $query = "SELECT id, display_name FROM users WHERE is_customer = 1 AND is_deleted = 0 ORDER BY display_name";
        return \DB::select($query);
    }

    /**
     * Get customer language by ID
     * 
     * @param int $customerId Customer ID
     * @return string|null Language code
     */
    public static function getCustomerLanguage($customerId)
    {
        $query = "SELECT language FROM users WHERE id = ? AND is_customer = 1 LIMIT 1";
        $result = \DB::select($query, [$customerId]);
        
        return !empty($result) ? $result[0]->language : null;
    }
    
    /**
     * Create a new project
     * 
     * @param array $data Project data
     * @return bool Success or failure
     */
    public static function createProject(array $data)
    {
        try {
            // Get customer's language for translated_lang field
            $translatedLang = self::getCustomerLanguage($data['customer_id']);
            
            $query = "INSERT INTO projects (user_id, customer_id, original_lang, translated_lang, source, date, location, 
                     start_time, end_time, source_url, need_cut, need_analyze, need_translate, need_metadata, created_at, updated_at) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())";
            
            $queryParams = [
                $data['user_id'],
                $data['customer_id'],
                $data['original_lang'],
                $translatedLang,
                $data['source'],
                $data['date'],
                $data['location'],
                $data['start_time'],
                $data['end_time'],
                $data['source_url'],
                $data['need_cut'] ?? 1,
                $data['need_analyze'] ?? 1,
                $data['need_translate'] ?? 1,
                $data['need_metadata'] ?? 1
            ];
            
            // Try to execute the query
            $result = \DB::insert($query, $queryParams);
            
            return $result;
        } catch (\Exception $e) {
            // Re-throw the exception for handling upstream
            throw $e;
        }
    }
    
    /**
     * Update video URL for a project
     * 
     * @param int $projectId Project ID
     * @param string $videoUrl New video URL
     * @return bool Success or failure
     */
    public static function updateVideoUrl($projectId, $videoUrl)
    {
        try {
            $query = "UPDATE projects SET video_url = ? WHERE id = ?";
            $result = \DB::update($query, [$videoUrl, $projectId]);
            
            return $result > 0;
        } catch (\Exception $e) {
            // Re-throw the exception for handling upstream
            throw $e;
        }
    }
    
    /**
     * Create project log entry
     * 
     * @param int $projectId Project ID
     * @param int $status Status value
     * @param int $progress Progress value
     * @return int|null Log ID if created successfully, null on failure
     */
    public static function createProjectLog($projectId, $status, $progress)
    {
        try {
            $query = "INSERT INTO project_logs (project_id, status, progress) VALUES (?, ?, ?)";
            $result = \DB::insert($query, [$projectId, $status, $progress]);
            
            if ($result) {
                return \DB::getPdo()->lastInsertId();
            }
            
            return null;
        } catch (\Exception $e) { 
            // Re-throw the exception for handling upstream
            throw $e;
        }
    }
    
    /**
     * Update project log entry by project ID
     * 
     * @param int $projectId Project ID
     * @param int $status New status value
     * @param int $progress New progress value
     * @return bool Success or failure
     */
    public static function updateProjectLogByProjectId($projectId, $status, $progress)
    {
        try {
            $query = "UPDATE project_logs SET status = ?, progress = ? WHERE project_id = ?";
            $result = \DB::update($query, [$status, $progress, $projectId]);
            
            return $result > 0;
        } catch (\Exception $e) {
            // Re-throw the exception for handling upstream
            throw $e;
        }
    }
}