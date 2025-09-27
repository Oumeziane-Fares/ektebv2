<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;


class VideoModel
{


   






    /**
     * Insert a new video row using raw SQL and return the inserted ID.
     * WE USE IT IN : FOR CREATE SERVERAL VIDEOS IN public function store in VideoService.php
     */
    public function store(
        int $userId,
        int $platformId,
        ?string $sourceUrl,
        string $originalLang,
        ?string $source,
        ?string $location,
        string $startTime,
        string $endTime,
        string $date,
        bool $skipCutting = false,
        bool $skipTranscription = false,
        bool $autoCreateMetadata = false,
        ?string $videoUrl = null,
        bool $directMontage = false,
        ?string $uniqueFolder = null,
        ?string $title = null,
        bool $isTest = false
    ): int {
        $translatedLang = $this->getTranslatedLang($platformId);
    
        $meta = [
            'unique_folder' => $uniqueFolder,
            'title' => $title,
        ];
    
        $query = 'INSERT INTO videos (
            user_id, platform_id, source_url, original_lang, translated_lang, source, location,
            start_time, end_time, date, skip_cutting, skip_transcription, auto_create_metadata, direct_montage, video_url, meta, is_test, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    
        DB::insert($query, [
            $userId,
            $platformId,
            $sourceUrl,
            $originalLang,
            $translatedLang,
            $source,
            $location,
            $startTime,
            $endTime,
            $date,
            $skipCutting ? 1 : 0,
            $skipTranscription ? 1 : 0,
            $autoCreateMetadata ? 1 : 0,
            $directMontage ? 1 : 0,
            $videoUrl,
            json_encode($meta),
            $isTest ? 1 : 0,
            now(),
            now(),
        ]);
    
        return (int) DB::getPdo()->lastInsertId();
    }
    
    

    // we use it in the store function in VideoModel.php
    // get translated lang from current user to send it with the video's data
    public function getTranslatedLang(int $platformId): string
    {
        $query = "
            SELECT JSON_UNQUOTE(JSON_EXTRACT(meta, '$.translated_language')) AS translated_language
            FROM platforms
            WHERE id = ?
        ";
        $result = DB::select($query, [$platformId]);
        
        return $result[0]->translated_language ?? 'en';

    }
    


    
    


    





    /**
     * WE USE IT IN : FOR INDEX PAGE TO GET THE VIDEOS PAGINATION WITH FILTERS IN public function index in VideoController.php
     * Get videos with platform information for index page with pagination
     * 
     * @param int $page Current page number
     * @param int $perPage Number of items per page
     * @param int|null $platformId Optional filter by platform ID
     * @param int|null $userId Optional filter by user ID (creator)
     * @param int|null $status Optional filter by status
     * @return array Array with 'data', 'total', 'per_page', 'current_page', 'last_page'
     */
    public function index(
        int $page = 1,
        int $perPage = 10,
        ?int $platformId = null,
        ?int $userId = null,
        ?int $status = null,
        int $isTest = 0
    ): array {
        // Current authenticated user
        $authId = Auth::id();
    
        // Pagination offset
        $offset = ($page - 1) * $perPage;
    
        // Arrays for WHERE conditions and bound parameters
        $where = [];
        $params = [];
    
        // Get only user's platforms if user is not admin
        if (!isAdmin($authId)) {
            $platforms   = $this->getPlatforms($authId, false);
            $platformIds = array_map(fn($p) => $p->id, $platforms);
  
            // Add condition: project must belong to allowed platforms
            $placeholders = implode(',', array_fill(0, count($platformIds), '?'));
            $where[] = "videos.platform_id IN ($placeholders)";
            $params  = array_merge($params, $platformIds);
        }
    
        // Apply optional filters (platform, user, status)
        if ($platformId) {
            $where[]  = 'videos.platform_id = ?';
            $params[] = $platformId;
        }
        if ($userId) {
            $where[]  = 'videos.user_id = ?';
            $params[] = $userId;
        }
        if ($status) {
            $where[]  = 'videos.status = ?';
            $params[] = $status;
        }
        if (isset($isTest)) {
            $where[]  = 'videos.is_test = ?';
            $params[] = $isTest ? 1 : 0 ;
        }
        // Combine all WHERE clauses
        $whereClause = $where ? 'WHERE ' . implode(' AND ', $where) : '';
    
        // Add is_deleted = 0 filter to where clause
        $whereForCount = $whereClause;
        if (empty($whereForCount)) {
            $whereForCount = "WHERE videos.is_deleted = 0";
        } else {
            $whereForCount .= " AND videos.is_deleted = 0";
        }
        
        // Count total rows
        $countSql = "SELECT COUNT(*) as total FROM videos $whereForCount";
        $total    = DB::selectOne($countSql, $params)->total ?? 0;
    
        // ------------------------------------
        // Fetch paginated data with joins
        // ------------------------------------
        $queryWhereClause = "";
        if (empty($whereClause)) {
            $queryWhereClause = "WHERE videos.is_deleted = 0";
        } else {
            $queryWhereClause = "$whereClause AND videos.is_deleted = 0";
        }

        $query = "
            SELECT videos.id, videos.meta, videos.created_at, videos.status, videos.platform_id, videos.user_id, videos.is_deleted,
                   platforms.name AS platform_name, users.name AS user_name
            FROM videos
            LEFT JOIN platforms ON videos.platform_id = platforms.id
            LEFT JOIN users ON videos.user_id = users.id
            $queryWhereClause
            ORDER BY videos.created_at DESC
            LIMIT ? OFFSET ?
        ";
    
        // Append pagination params (limit, offset)
        $results = DB::select($query, array_merge($params, [$perPage, $offset]));
    
        // Normalize meta (decode JSON + prepend AWS URL to cover)
        $awsS3 = env('AWS_S3_BASE_URL');
        $data  = array_map(function ($row) use ($awsS3) {
            $meta = json_decode($row->meta ?? '{}', true);
    
            if (!empty($meta['covers']['selected'])) {
                $meta['covers']['selected'] = $awsS3 . $meta['covers']['selected'];
            }
    
            // Return row as array + replace meta with normalized version
            return [
                ... (array) $row,
                'meta' => $meta,
            ];
        }, $results);
    
        // Return paginated response
        return [
            'data'         => $data,
            'total'        => $total,
            'per_page'     => $perPage,
            'current_page' => $page,
            'last_page'    => (int) ceil($total / $perPage),
        ];
    }
    



    // function to get all users
    // WE USE IT IN : FOR INDEX PAGE TO GET THE USERS IN public function index in VideoController.php
    public function getUsers(?int $userId = null, bool $isAdmin = false): array
    {
        if ($isAdmin) {
            return DB::select("SELECT id, name FROM users");
        }
    
        $query = "
            SELECT users.id, users.name
            FROM user_platform up
            INNER JOIN users ON up.user_id = users.id
            WHERE up.user_id = ?
        ";
        return DB::select($query, [$userId]);
    }
    



    // Get platforms depending on user type
    public function getPlatforms(?int $userId = null, bool $isAdmin = false): array
    {
        // if admin → return all platforms
        if ($isAdmin) {
            return DB::select("SELECT id, name FROM platforms");
        }

        // if not admin → return only user's platforms
        $query = "
            SELECT p.id, p.name
            FROM user_platform up
            INNER JOIN platforms p ON up.platform_id = p.id
            WHERE up.user_id = ?
        ";
        return DB::select($query, [$userId]);
    }









    /**
     * Check if video has meta title and description, and set default values if not
     * 
     * WE USE IT IN : FOR CHECKING AND SETTING THE DEFAULT META IN public function handle in ProcessProjectVideoCut.php
     * 
     * @param int $videoId Project ID
     * @return array|null The current meta data or null if video not found
     * 
     */
    public function checkAndSetDefaultMeta(int $videoId): ?array
    {
        try {
            // Get existing meta
            $query = 'SELECT meta FROM videos WHERE id = ? LIMIT 1';
            $result = DB::select($query, [$videoId]);
    
            $meta = json_decode($result[0]->meta ?? '{}', true) ?: [];
    
            // Define required fields with default values
            $defaults = [
                'title'       => 'title',
                'main_title'  => 'main title',
                'description' => 'description',
            ];
    
            $needsUpdate = false;
    
            // Apply defaults if missing/empty
            foreach ($defaults as $key => $defaultValue) {
                if (empty($meta[$key])) {
                    $meta[$key] = $defaultValue;
                    $needsUpdate = true;
                }
            }
    
            // Update meta if changed
            if ($needsUpdate) {
                $query = 'UPDATE videos SET meta = ? WHERE id = ?';
                DB::update($query, [json_encode($meta, JSON_UNESCAPED_UNICODE),$videoId]); 
            }
    
            return $meta;
        } catch (\Exception $e) {
            \Log::error('Error checking meta data', [
                'video_id' => $videoId,
                'message'  => $e->getMessage(),
                'trace'    => $e->getTraceAsString()
            ]);
            return null;
        }
    }

    
    
    

    /**
     * Get date format for a platform from its meta data
     * 
     * @param int $platformId The platform ID
     * @return string|null The date format or null if not found
     */
    public function getDateFormatForPlatform(int $platformId): ?string
    {
        $query = "
            SELECT JSON_UNQUOTE(JSON_EXTRACT(meta, '$.format_date')) AS format_date
            FROM platforms
            WHERE id = ?
        ";
        
        $result = DB::select($query, [$platformId]);
        
        return isset($result[0]) ? $result[0]->format_date : null;
    }
    
    /**
     * Update the date_formated field in the meta JSON column for a video
     * 
     * @param int $videoId The video ID
     * @param string $formattedDate The formatted date to add to meta
     * @return bool Success status
     */
    // public function updateVideoDateFormatted(int $videoId, string $formattedDate): bool
    // {
    //     try {
    //         // First get the current meta
    //         $query = "SELECT meta FROM videos WHERE id = ?";
    //         $result = DB::select($query, [$videoId]);
            
    //         if (empty($result)) {
    //             return false;
    //         }
            
    //         // Decode the current meta as array
    //         $meta = json_decode($result[0]->meta, true);
    //         if (!is_array($meta)) {
    //             $meta = [];
    //         }
            
    //         // Add or update the date_formated key
    //         $meta['date_formated'] = $formattedDate;
            
    //         // Update the meta column
    //         $updateQuery = "UPDATE videos SET meta = ?, updated_at = ? WHERE id = ?";
    //         return DB::update($updateQuery, [
    //             json_encode($meta),
    //             now(),
    //             $videoId
    //         ]) > 0;
    //     } catch (\Exception $e) {
    //         \Log::error('Error updating date_formated in meta', [
    //             'project_id' => $videoId,
    //             'message' => $e->getMessage(),
    //             'trace' => $e->getTraceAsString()
    //         ]);
    //         return false;
    //     }
    // }
    











   
    /**
     * Delete videos and their associated S3 files
     * WE USE IT IN : FOR DELETE PAGE TO DELETE THE VIDEOS IN public function deleteVideos in VideoController.php
     * @param array $projectIds Array of project IDs to delete
     * @return array Array with success/error info
     */
    public function deleteVideos(array $projectIds): array
    {
        if (empty($projectIds)) {
            return [
                'success' => false,
                'message' => 'No videos specified',
                'deleted' => 0,
                'errors'  => []
            ];
        }
    
        $deleted = 0;
        $errors  = [];
    
        foreach ($projectIds as $projectId) {
                // Call updateVideoInfo to set is_deleted = 1
                $success = $this->updateVideoInfo($projectId, ['is_deleted' => 1]);
    
                if ($success) {
                    $deleted++;
                } else {
                    $errors[] = "Failed to soft delete project ID {$projectId}";
                }
        }
    
        return [
            'success' => ($deleted > 0),
            'message' => $deleted > 0 
                ? "Successfully soft deleted {$deleted} videos" 
                : "Failed to soft delete videos",
            'deleted' => $deleted,
            'errors'  => $errors
        ];
    }
    






    

    /**
     * Get video details by ID
     * 
     * WE USE IT IN : FOR RESULTS PAGE IN public function results in VideoController.php
     * WE USE IT IN : FOR MANUAL PAGE IN public function manual in VideoController.php
     * WE USE IT IN : FOR UPDATING THE META IN public function replaceSubtitleFile in VideoController.php
     * WE USE IT IN : FOR UPDATING THE META IN public function addCover in VideoController.php
     * WE USE IT IN : FOR UPDATING THE META IN public function updateVideo in VideoController.php
     * WE USE IT IN : FOR UPDATING THE META IN public function handle in ProcessProjectTranscription.php
     * WE USE IT IN : FOR UPDATING THE META IN public function handle in ProcessProjectVideoCut.php
     * WE USE IT IN : FOR UPDATING THE META IN public function handle in ProcessProjectVideoDownload.php
     * WE USE IT IN : FOR UPDATING THE META IN public function getVideoById in VideoService.php
     * WE USE IT IN : FOR UPDATING THE META IN public function replaceSubtitleFile in VideoService.php
     * WE USE IT IN : FOR UPDATING THE META IN public function updateSubtitles in VideoService.php
     * WE USE IT IN : FOR UPDATING THE META IN public function sendToMontageApi in VideoService.php
     * 
     * 
     * 
     * @param int $videoId Video ID
     * @return array|null Video data or null if not found
     */
    public function getVideoById(int $videoId, bool $isAdmin = false, ?int $authId = null): ?array
    {
        $query = "
            SELECT 
                videos.*,
                users.name AS user_name,
                platforms.name AS platform_name
            FROM videos
            LEFT JOIN users ON users.id = videos.user_id
            LEFT JOIN platforms ON platforms.id = videos.platform_id
        ";
    
        if ($isAdmin) {
            $query .= " WHERE videos.id = ? LIMIT 1";
            $params = [$videoId];
        } else {
            $query .= "
                INNER JOIN user_platform 
                    ON user_platform.platform_id = videos.platform_id
                   AND user_platform.user_id = ?
                WHERE videos.id = ?
                LIMIT 1
            ";
            $params = [$authId, $videoId];
        }
    
        $result = DB::select($query, $params);
    
        if (empty($result)) {
            return null;
        }
    
        $video = (array)$result[0];
    
        // Prefix
        $prefix = env('AWS_S3_BASE_URL');

        // status
        $video['status'] = !empty($video['status']) ? $video['status'] : null;

        // user and platform names
        $video['user_name']     = $video['user_name'] ?? null;
        $video['platform_name'] = $video['platform_name'] ?? null;

        
        // main files
        $video['source_url']      = !empty($video['source_url']) ? $video['source_url'] : null;
        $video['video_url']       = !empty($video['video_url']) ? $prefix . $video['video_url'] : null;
        $video['cutted_url']      = !empty($video['cutted_url']) ? $prefix . $video['cutted_url'] : null;
        $video['srt_original']    = !empty($video['srt_original']) ? $prefix . $video['srt_original'] : null;
        $video['srt_translated']  = !empty($video['srt_translated']) ? $prefix . $video['srt_translated'] : null;
        
        // video params
        $video['location']        = !empty($video['location']) ? $video['location'] : null;
        $video['source']          = !empty($video['source']) ? $video['source'] : null;
        $video['date']            = !empty($video['date']) ? $video['date'] : null;
        $video['start_time']      = !empty($video['start_time']) ? $video['start_time'] : null;
        $video['end_time']        = !empty($video['end_time']) ? $video['end_time'] : null;
        $video['original_lang']   = !empty($video['original_lang']) ? $video['original_lang'] : null;
        $video['translated_lang'] = !empty($video['translated_lang']) ? $video['translated_lang'] : null;
        
        
        // decode meta
        $video['meta'] = json_decode($video['meta'] ?? '{}', true) ?: [];

        $video['meta']['unique_folder'] = !empty($video['meta']['unique_folder']) ? $video['meta']['unique_folder'] : null;
        $video['meta']['final_video'] = !empty($video['meta']['final_video']) ? $prefix . $video['meta']['final_video'] : null;
        $video['meta']['tiktok_video'] = !empty($video['meta']['tiktok_video']) ? $prefix . $video['meta']['tiktok_video'] : null;
        $video['meta']['pr_file'] = !empty($video['meta']['pr_file']) ? $prefix . $video['meta']['pr_file'] : null;
        $video['meta']['ps_file'] = !empty($video['meta']['ps_file']) ? $prefix . $video['meta']['ps_file'] : null;
        $video['meta']['srt_file'] = !empty($video['meta']['srt_file']) ? $prefix . $video['meta']['srt_file'] : null;

        // Process chat messages
        $chatJson = $video['chat'] ?? '[]';
        $chatMessages = json_decode($chatJson, true) ?: [];
        
        // Process messages to ensure they have the correct format and URL prefixes
        foreach ($chatMessages as $key => $message) {
            // Ensure the type field exists
            if (!isset($message['type'])) {
                $chatMessages[$key]['type'] = 'text';
            }
            
            // If it's an image message and doesn't start with http or https, add the AWS S3 base URL
            if ($message['type'] === 'img' && 
                !empty($message['message']) && 
                !str_starts_with($message['message'], 'http://') && 
                !str_starts_with($message['message'], 'https://') &&
                !str_starts_with($message['message'], $prefix)) {
                $chatMessages[$key]['message'] = $prefix . $message['message'];
            }
        }
        
        $video['chat'] = $chatMessages;

        // If covers are already structured in meta (new format), use them as is
        if (isset($video['meta']['covers']) && is_array($video['meta']['covers'])) {
            // If covers exist and they are already in array format, add prefix to URLs if needed
            if (isset($video['meta']['covers']) && is_array($video['meta']['covers'])) {
                foreach ($video['meta']['covers'] as $key => $value) {
                    if (!empty($value) && is_string($value) && !str_starts_with($value, 'http')) {
                        $video['meta']['covers'][$key] = $prefix . $value;
                    }
                }
            }
        } else {
            // Legacy format - convert from flat keys to structured object
            $covers = [];
            foreach ($video['meta'] as $key => $value) {
                if (strpos($key, 'cover_') === 0 && !empty($value)) {
                    $coverIndex = str_replace('cover_', '', $key);
                    $covers[$coverIndex] = $prefix . $value;
                }
            }
            
            if (!empty($covers)) {
                $video['meta']['covers'] = $covers;
            }
        }
        
        // Same for final_covers
        if (isset($video['meta']['final_covers']) && is_array($video['meta']['final_covers'])) {
            // Add prefix to URLs if needed
            foreach ($video['meta']['final_covers'] as $key => $value) {
                if (!empty($value) && is_string($value) && !str_starts_with($value, 'http')) {
                    $video['meta']['final_covers'][$key] = $prefix . $value;
                }
            }
        } else {
            // Legacy format - convert from flat keys to structured object
            $finalCovers = [];
            foreach ($video['meta'] as $key => $value) {
                if (strpos($key, 'final_covers_') === 0 && !empty($value)) {
                    $coverIndex = str_replace('final_covers_', '', $key);
                    $finalCovers[$coverIndex] = $prefix . $value;
                }
            }
            
            if (!empty($finalCovers)) {
                $video['meta']['final_covers'] = $finalCovers;
            }
        }
    
        // skips
        $video['skip_cutting']        = (bool)($video['skip_cutting'] ?? 0);
        $video['skip_transcription']  = (bool)($video['skip_transcription'] ?? 0);
        $video['direct_montage']      = (bool)($video['direct_montage'] ?? 0);
    
        return $video;
    }
    












    // get active and available servers
    //WE USE IT IN : FOR GETTING THE ACTIVE SERVERS IN public function sendToMontageApi in VideoService.php
    public function getActiveServers()
    {
        $sql = "SELECT * FROM montage_servers WHERE is_active = 1 AND status = 1";
        return \DB::select($sql);
    }



    // 
    // WE USE IT IN : FOR GETTING THE SPEAKERS COUNT IN public function sendToMontageApi in VideoService.php
    public function getSpeakersCount(array $meta): int
    {
        if (!isset($meta['speakers']) || !is_array($meta['speakers'])) {
            return 0;
        }
        
        // Count only speakers with name keys (name1, name2, etc.)
        $speakerCount = 0;
        foreach ($meta['speakers'] as $key => $value) {
            if (strpos($key, 'name') === 0 && !empty($value)) {
                $speakerCount++;
            }
        }
        
        return $speakerCount;
    }
















    


    /**
     * Update video information for database fields
     * 
     * WE USE IT IN : FOR UPDATING THE DB COLUMNS IN public function updateVideo in VideoController.php
     * WE USE IT IN : FOR UPDATING THE DB COLUMNS IN public function replaceSubtitleFile in VideoService.php
     * WE USE IT IN : FOR UPDATING THE DB COLUMNS IN public function updateSubtitles in VideoController.php
     * WE USE IT IN : FOR UPDATING THE STATUS IN Jobs
     * 
     * @param int $videoId Video ID to update
     * @param array $data Data to update containing regular fields
     * @return bool True if successful, false otherwise
     */
    public function updateVideoInfo(int $videoId, array $data): bool
    {
        try {
            $allowedFields = ['status','source','location','date','srt_original','srt_translated','is_deleted','is_archived', 'is_test', 'cutted_url','video_url','skip_cutting','skip_transcription','direct_montage'];
            $dbFields = [];
    
            foreach ($allowedFields as $field) {
                if (isset($data[$field])) {
                    $dbFields[$field] = $data[$field];
                }
            }
    
            if (!empty($dbFields)) {
                $updateFields = [];
                $updateValues = [];
    
                foreach ($dbFields as $field => $value) {
                    $updateFields[] = "$field = ?";
                    $updateValues[] = $value;
                }
    
                $updateFields[] = "updated_at = ?";
                $updateValues[] = now();
                $updateValues[] = $videoId;
    
                $query = "UPDATE videos SET " . implode(", ", $updateFields) . " WHERE id = ?";
                DB::update($query, $updateValues);
            }
    
            $metaFields = [
                'main_title','title','description','date_formated','speakers',
                'covers','final_covers','pr_file','ps_file','srt_file',
                'final_video','tiktok_video','unique_folder'
            ];
            $metaData = [];
    
            foreach ($metaFields as $field) {
                if (isset($data[$field])) {
                    $metaData[$field] = $data[$field];
                }
            }
    
            if (!empty($metaData)) {
                return $this->updateVideoInfoMeta($videoId, $metaData);
            }
    
            return true;
    
        } catch (\Exception $e) {
            \Log::error('Model error updating video info', [
                'video_id' => $videoId,
                'message'  => $e->getMessage()
            ]);
            return false;
        }
    }
    
    public function updateVideoInfoMeta(int $videoId, array $metaData): bool
    {
        try {
            $query = "SELECT meta FROM videos WHERE id = ? LIMIT 1";
            $result = DB::select($query, [$videoId]);
    
            if (empty($result)) {
                return false;
            }
    
            $existingMeta = json_decode($result[0]->meta ?? '{}', true) ?: [];
    
            foreach ($metaData as $field => $value) {
                if ($field === 'covers' || $field === 'final_covers') {
                    $existingMeta[$field] = $value;
                } else {
                    $existingMeta[$field] = $value;
                }
            }
    
            $query = "UPDATE videos SET meta = ?, updated_at = ? WHERE id = ?";
            DB::update($query, [
                json_encode($existingMeta, JSON_UNESCAPED_UNICODE),
                now(),
                $videoId
            ]);
    
            return true;
    
        } catch (\Exception $e) {
            \Log::error('Model error updating video meta', [
                'video_id' => $videoId,
                'message'  => $e->getMessage()
            ]);
            return false;
        }
    }
    
    
    






















    public function addChatMessage(int $videoId, int $userId, string $message, string $type = 'text'): bool
    {
        try {
            // Get current video data
            $query = "SELECT chat FROM videos WHERE id = ? LIMIT 1";
            $result = DB::select($query, [$videoId]);
            
            if (empty($result)) {
                \Log::error('addChatMessage: video not found', ['video_id' => $videoId]);
                return false;
            }
            
            // Parse existing chat
            $chatJson = $result[0]->chat ?? '[]';
            $chat = json_decode($chatJson, true) ?: [];
            
            // Get user info
            $userQuery = "SELECT name FROM users WHERE id = ? LIMIT 1";
            $userResult = DB::select($userQuery, [$userId]);
            $username = $userResult[0]->name ?? 'Unknown User';
            
            // Add new message with unique ID
            $uniqueMessageId = uniqid('msg_');
            $chat[] = [
                'id' => $uniqueMessageId, // Use a unique ID for each message
                'user_id' => $userId, // Store user ID separately for reference
                'username' => $username,
                'message' => $message,
                'timestamp' => now()->toIso8601String(),
                'type' => $type
            ];
            
            // Update chat in database
            $updateQuery = "UPDATE videos SET chat = ?, updated_at = ? WHERE id = ?";
            DB::update($updateQuery, [
                json_encode($chat, JSON_UNESCAPED_UNICODE),
                now(),
                $videoId,
            ]);
            
            return true;
        } catch (\Exception $e) {
            \Log::error('Error adding chat message', [
                'video_id' => $videoId,
                'user_id' => $userId,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return false;
        }
    }
    
    /**
     * Get chat messages for a video
     * 
     * @param int $videoId Video ID
     * @return array|null Array of chat messages or null if video not found
     */
    public function getChatMessages(int $videoId): ?array
    {
        try {
            $query = "SELECT chat FROM videos WHERE id = ? LIMIT 1";
            $result = DB::select($query, [$videoId]);
            
            if (empty($result)) {
                \Log::error('getChatMessages: video not found', ['video_id' => $videoId]);
                return null;
            }
            
            // Parse chat
            $chatJson = $result[0]->chat ?? '[]';
            $messages = json_decode($chatJson, true) ?: [];
            
            // Process messages to ensure they have the correct format and URL prefixes
            $awsS3BaseUrl = env('AWS_S3_BASE_URL');
            foreach ($messages as $key => $message) {
                // Ensure the type field exists
                if (!isset($message['type'])) {
                    $messages[$key]['type'] = 'text';
                }
                
                // If it's an image message and doesn't start with http or https, add the AWS S3 base URL
                if ($message['type'] === 'img' && 
                    !empty($message['message']) && 
                    !str_starts_with($message['message'], 'http://') && 
                    !str_starts_with($message['message'], 'https://') &&
                    !str_starts_with($message['message'], $awsS3BaseUrl)) {
                    $messages[$key]['message'] = $awsS3BaseUrl . $message['message'];
                }
            }
            
            return $messages;
            
        } catch (\Exception $e) {
            \Log::error('Error getting chat messages', [
                'video_id' => $videoId,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return null;
        }
    }
}
