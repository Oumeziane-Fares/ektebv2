<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class VideoFeedModel
{
    /**
     * Get all video feed records with pagination
     * 
     * @param int $page Page number (1-based)
     * @param int $perPage Items per page
     * @return array Array with items and pagination info
     */
    public function getPaginated(int $page = 1, int $perPage = 50): array
    {
        try {
            $offset = ($page - 1) * $perPage;
            
            // Count total records
            $countQuery = "SELECT COUNT(*) as total FROM video_feed";
            $countResult = DB::select($countQuery);
            $total = $countResult[0]->total ?? 0;
            
            // Get paginated records
            $query = "SELECT * FROM video_feed ORDER BY id DESC LIMIT ? OFFSET ?";
            $result = DB::select($query, [$perPage, $offset]);
            
            // Format results
            $items = [];
            $awsS3BaseUrl = env('AWS_S3_BASE_URL', '');
            
            foreach ($result as $row) {
                $item = (array) $row;
                
                // Decode meta JSON
                if (isset($item['meta']) && is_string($item['meta'])) {
                    $metaArray = json_decode($item['meta'], true) ?: [];
                    $item['meta'] = $metaArray;
                    
                    // Prefix video_url with AWS_S3_BASE_URL if it doesn't already have it
                    if (!empty($metaArray['video_url']) && !empty($awsS3BaseUrl) && 
                        strpos($metaArray['video_url'], 'http') !== 0) {
                        $item['meta']['video_url'] = $awsS3BaseUrl . $metaArray['video_url'];
                    }
                }
                
                $items[] = $item;
            }
            
            return [
                'items' => $items,
                'total' => $total,
                'page' => $page,
                'per_page' => $perPage,
                'last_page' => ceil($total / $perPage)
            ];
        } catch (\Exception $e) {
            \Log::error('Error getting paginated video feed records', [
                'error' => $e->getMessage()
            ]);
            
            return [
                'items' => [],
                'total' => 0,
                'page' => $page,
                'per_page' => $perPage,
                'last_page' => 0
            ];
        }
    }
    
    /**
     * Update multiple video feed records
     * 
     * @param array $records Array of records with id, status, and meta
     * @return array Results with success and failure counts
     */
    public function bulkUpdate(array $records): array
    {
        $success = 0;
        $failed = 0;
        
        foreach ($records as $record) {
            if (!isset($record['id'])) {
                $failed++;
                continue;
            }
            
            $id = $record['id'];
            
            // Update status if provided
            if (isset($record['status'])) {
                if ($this->updateStatus($id, $record['status'])) {
                    $success++;
                } else {
                    $failed++;
                }
            }
            
            // Update meta if provided
            if (isset($record['meta']) && is_array($record['meta'])) {
                if ($this->updateMeta($id, $record['meta'])) {
                    $success++;
                } else {
                    $failed++;
                }
            }
        }
        
        return [
            'success' => $success,
            'failed' => $failed
        ];
    }
    
    /**
     * Delete multiple video feed records
     * 
     * @param array $ids Array of record IDs
     * @return int Number of deleted records
     */
    public function bulkDelete(array $ids): int
    {
        if (empty($ids)) {
            return 0;
        }
        
        try {
            $placeholders = implode(',', array_fill(0, count($ids), '?'));
            $query = "DELETE FROM video_feed WHERE id IN ({$placeholders})";
            
            return DB::delete($query, $ids);
        } catch (\Exception $e) {
            \Log::error('Error deleting video feed records', [
                'ids' => $ids,
                'error' => $e->getMessage()
            ]);
            return 0;
        }
    }

    /**
     * Insert a new video feed record
     * 
     * @param string $link Original video link
     * @param string $videoUrl Uploaded video URL
     * @param array $meta Additional metadata
     * @return int|null The inserted ID or null on failure
     */
    public function insert(string $link, string $videoUrl, array $meta): ?int
    {
        try {
            // Store link and videoUrl inside the meta JSON
            $meta['link'] = $link;
            $meta['video_url'] = $videoUrl;
            $meta['language'] = 'arabic';
            
            $query = "INSERT INTO video_feed (
                status, meta, created_at, updated_at
            ) VALUES (?, ?, NOW(), NOW())";
            
            DB::insert($query, [
                0, // Initial status
                json_encode($meta)
            ]);
            
            return (int) DB::getPdo()->lastInsertId();
        } catch (\Exception $e) {
            \Log::error('Error inserting video feed', [
                'link' => $link,
                'error' => $e->getMessage()
            ]);
            return null;
        }
    }

    /**
     * Update the meta field of a video feed record
     * 
     * @param int $id Record ID
     * @param array $meta New metadata
     * @return bool Success status
     */
    public function updateMeta(int $id, array $meta): bool
    {
        try {
            // First get existing meta data to preserve link and video_url
            $query = "SELECT meta FROM video_feed WHERE id = ? LIMIT 1";
            $result = DB::select($query, [$id]);
            
            if (empty($result)) {
                return false;
            }
            
            // Parse existing meta
            $metaJson = $result[0]->meta ?? '{}';
            $currentMeta = json_decode($metaJson, true) ?: [];
            
            // Preserve link and video_url if they exist
            if (isset($currentMeta['link']) && !isset($meta['link'])) {
                $meta['link'] = $currentMeta['link'];
            }
            
            if (isset($currentMeta['video_url']) && !isset($meta['video_url'])) {
                $meta['video_url'] = $currentMeta['video_url'];
            }
            
            $updateQuery = "UPDATE video_feed SET meta = ?, updated_at = NOW() WHERE id = ?";
            DB::update($updateQuery, [
                json_encode($meta),
                $id
            ]);
            
            return true;
        } catch (\Exception $e) {
            \Log::error('Error updating video feed meta', [
                'id' => $id,
                'error' => $e->getMessage()
            ]);
            return false;
        }
    }

    /**
     * Update the status of a video feed record
     * 
     * @param int $id Record ID
     * @param int $status New status (0=processing, 1=completed, 2=error)
     * @return bool Success status
     */
    public function updateStatus(int $id, int $status): bool
    {
        try {
            $query = "UPDATE video_feed SET status = ?, updated_at = NOW() WHERE id = ?";
            
            DB::update($query, [
                $status,
                $id
            ]);
            
            return true;
        } catch (\Exception $e) {
            \Log::error('Error updating video feed status', [
                'id' => $id,
                'error' => $e->getMessage()
            ]);
            return false;
        }
    }

    /**
     * Get a video feed record by ID
     * 
     * @param int $id Record ID
     * @return array|null Record data or null if not found
     */
    public function findById(int $id): ?array
    {
        try {
            $query = "SELECT * FROM video_feed WHERE id = ? LIMIT 1";
            $result = DB::select($query, [$id]);
            
            if (empty($result)) {
                return null;
            }
            
            $item = (array) $result[0];
            
            // Convert JSON meta to array
            if (isset($item['meta']) && is_string($item['meta'])) {
                $item['meta'] = json_decode($item['meta'], true) ?: [];
            }
            
            return $item;
        } catch (\Exception $e) {
            \Log::error('Error finding video feed by ID', [
                'id' => $id,
                'error' => $e->getMessage()
            ]);
            return null;
        }
    }
}
