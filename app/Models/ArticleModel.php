<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class ArticleModel
{
    /**
     * Create a new article in the database using raw SQL
     *
     * @param array $data Article data including platform_id, user_id, meta
     * @return int The inserted article ID
     */
    public function store(array $data): int
    {
        $query = 'INSERT INTO articles (
            status, platform_id, user_id, meta, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?)';

        DB::insert($query, [
            0, // Default status
            $data['platform_id'],
            $data['user_id'],
            json_encode($data['meta']),
            now(),
            now(),
        ]);

        return (int) DB::getPdo()->lastInsertId();
    }

    /**
     * Get platforms that have article functionality enabled
     * based on user permissions
     *
     * @param int $userId The user ID
     * @param bool $isRootOrCoordinator Whether the user has root/coordinator permissions
     * @return array Platforms data
     */
    public function getPlatforms(int $userId, bool $isRootOrCoordinator): array
    {
        // If user is root or general coordinator, return all platforms with article functionality
        if ($isRootOrCoordinator) {
            $query = "SELECT id, name FROM platforms WHERE JSON_EXTRACT(meta, '$.articles') = 1";
            return DB::select($query);
        }

        // Otherwise, return platforms the user has access to and have article functionality
        $query = "
            SELECT p.id, p.name
            FROM platforms p
            INNER JOIN user_platform up ON up.platform_id = p.id
            WHERE up.user_id = ? 
            AND JSON_EXTRACT(p.meta, '$.article') = 1
        ";

        return DB::select($query, [$userId]);
    }

    /**
     * Get article by ID
     *
     * @param int $id The article ID
     * @return array|null Article data or null if not found
     */
    public function getArticleById(int $id): ?array
    {
        $query = "
            SELECT a.*, 
                   u.name AS user_name, 
                   p.name AS platform_name
            FROM articles a
            LEFT JOIN users u ON u.id = a.user_id
            LEFT JOIN platforms p ON p.id = a.platform_id
            WHERE a.id = ? 
            LIMIT 1
        ";
        
        $result = DB::select($query, [$id]);

        if (empty($result)) {
            return null;
        }

        $article = (array)$result[0];
        
        // Decode meta column
        $article['meta'] = json_decode($article['meta'] ?? '{}', true) ?: [];

        return $article;
    }

    /**
     * Get articles with platform and user information with pagination
     * 
     * @param int $page Current page number
     * @param int $perPage Number of items per page (default 40)
     * @param int|null $platformId Optional filter by platform ID
     * @param int|null $status Optional filter by status
     * @return array Array with 'data', 'total', 'per_page', 'current_page', 'last_page'
     */
    public function getArticles(
        int $page = 1, 
        int $perPage = 40, 
        ?int $platformId = null,
        ?int $status = null
    ): array
    {
        $authId = Auth::id();
        $offset = ($page - 1) * $perPage;
    
        // Prepare where clause and parameters for filtering
        $whereClauses = [];
        $countParams = [];
        $queryParams = [];
    
        // Check permissions
        if (!isRoot($authId) && !isGeneralCoordinator($authId)) {
            // If not root or general coordinator, let them see only their platforms
            $platformIds = userPlatformIds($authId);
    
            if (empty($platformIds)) {
                return [
                    'data' => [],
                    'total' => 0,
                    'per_page' => $perPage,
                    'current_page' => $page,
                    'last_page' => 0
                ];
            }
    
            $whereClauses[] = 'articles.platform_id IN (' . implode(',', array_fill(0, count($platformIds), '?')) . ')';
            $countParams = array_merge($countParams, $platformIds);
            $queryParams = array_merge($queryParams, $platformIds);
        }
    
        // Add platform filter if provided
        if (!is_null($platformId)) {
            $whereClauses[] = 'articles.platform_id = ?';
            $countParams[] = $platformId;
            $queryParams[] = $platformId;
        }
    
        // Add status filter if provided
        if (!is_null($status)) {
            $whereClauses[] = 'articles.status = ?';
            $countParams[] = $status;
            $queryParams[] = $status;
        }
    
        // Construct the WHERE clause if we have any filters
        $whereClause = count($whereClauses) > 0 ? 'WHERE ' . implode(' AND ', $whereClauses) : '';
    
        // Get total count with filter
        $countQuery = "SELECT COUNT(*) as total FROM articles $whereClause";
        $totalResult = DB::select($countQuery, $countParams);
        $total = $totalResult[0]->total ?? 0;
    
        // Get paginated data
        $query = "
            SELECT 
                articles.id, 
                articles.meta, 
                articles.created_at, 
                articles.status, 
                platforms.name AS platform_name,
                users.name AS user_name
            FROM 
                articles
            LEFT JOIN 
                platforms ON articles.platform_id = platforms.id
            LEFT JOIN 
                users ON articles.user_id = users.id
            $whereClause
            ORDER BY 
                articles.created_at DESC
            LIMIT ? OFFSET ?
        ";
    
        // Add pagination params
        $queryParams[] = $perPage;
        $queryParams[] = $offset;
    
        $results = DB::select($query, $queryParams);
    
        // Process results to decode JSON meta field
        $data = array_map(function($row) {
            $row->meta = json_decode($row->meta ?? '{}', true) ?: [];
            return (array)$row;
        }, $results);
    
        $lastPage = ceil($total / $perPage);
    
        return [
            'data' => $data,
            'total' => $total,
            'per_page' => $perPage,
            'current_page' => $page,
            'last_page' => $lastPage
        ];
    }

    /**
     * Get article prompt from platform meta data
     *
     * @param int $platformId The platform ID
     * @return string The article prompt or default if not found
     */
    public function getArticlePromptForPlatform(int $platformId): string
    {
        $query = "
            SELECT JSON_UNQUOTE(JSON_EXTRACT(meta, '$.articles_prompt')) AS articles_prompt
            FROM platforms
            WHERE id = ?
        ";
        
        $result = DB::select($query, [$platformId]);
        
        return $result[0]->articles_prompt ?? '';
    }

    /**
     * Update an article's meta data
     * 
     * @param int $articleId The article ID
     * @param array $metaUpdates Updates for the meta JSON column
     * @return bool Success status
     */
    public function updateArticleMeta(int $articleId, array $metaUpdates): bool
    {
        try {
            // Get current meta
            $query = "SELECT meta FROM articles WHERE id = ? LIMIT 1";
            $result = DB::select($query, [$articleId]);
            
            if (empty($result)) {
                return false;
            }
            
            $meta = json_decode($result[0]->meta ?? '{}', true) ?: [];
            
            // Merge old meta with new values
            $meta = array_merge($meta, $metaUpdates);
            
            // Save back to DB
            $updateQuery = "UPDATE articles SET meta = ?, updated_at = ? WHERE id = ?";
            DB::update($updateQuery, [
                json_encode($meta, JSON_UNESCAPED_UNICODE),
                now(),
                $articleId,
            ]);
            
            return true;
        } catch (\Exception $e) {
            \Log::error('Error updating article meta', [
                'article_id' => $articleId,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return false;
        }
    }

    /**
     * Update article status
     * 
     * @param int $articleId The article ID
     * @param int $status The new status value
     * @return bool Success status
     */
    public function updateArticleStatus(int $articleId, int $status): bool
    {
        $query = 'UPDATE articles SET status = ?, updated_at = ? WHERE id = ?';
        $updated = DB::update($query, [
            $status,
            now(),
            $articleId,
        ]);

        return $updated > 0;
    }
}