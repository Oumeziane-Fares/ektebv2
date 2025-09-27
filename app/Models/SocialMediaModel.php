<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class SocialMediaModel
{
    protected $table = 'social_media';

    public function getAll()
    {
        $query = "SELECT sm.*, p.name as platform_name 
                  FROM {$this->table} sm
                  LEFT JOIN platforms p ON sm.platform_id = p.id";
        
        return DB::select($query);
    }

    public function getById($id)
    {
        $query = "SELECT sm.*, p.name as platform_name 
                  FROM {$this->table} sm
                  LEFT JOIN platforms p ON sm.platform_id = p.id
                  WHERE sm.id = ?";

        $result = DB::select($query, [$id]);
        return $result ? $result[0] : null;
    }

    public function create($data)
    {
        $query = "INSERT INTO {$this->table} (platform_id, brand_id, facebook_id, instagram_id, twitter_id, tiktok_id, youtube_id)
                  VALUES (?, ?, ?, ?, ?, ?, ?)";

        return DB::insert($query, [
            $data['platform_id'],
            $data['brand_id'] ?? null,
            $data['facebook_id'] ?? null,
            $data['instagram_id'] ?? null,
            $data['twitter_id'] ?? null,
            $data['tiktok_id'] ?? null,
            $data['youtube_id'] ?? null
        ]);
    }

    public function update($id, $data)
    {
        $query = "UPDATE {$this->table} 
                  SET platform_id = ?, 
                      brand_id = ?, 
                      facebook_id = ?, 
                      instagram_id = ?, 
                      twitter_id = ?, 
                      tiktok_id = ?, 
                      youtube_id = ?
                  WHERE id = ?";

        return DB::update($query, [
            $data['platform_id'],
            $data['brand_id'] ?? null,
            $data['facebook_id'] ?? null,
            $data['instagram_id'] ?? null,
            $data['twitter_id'] ?? null,
            $data['tiktok_id'] ?? null,
            $data['youtube_id'] ?? null,
            $id
        ]);
    }

    public function delete($id)
    {
        $query = "DELETE FROM {$this->table} WHERE id = ?";
        return DB::delete($query, [$id]);
    }

    public function getPlatforms()
    {
        if (isRoot() || isGeneralCoordinator()) {
            $query = "SELECT id, name 
                      FROM platforms 
                      WHERE JSON_EXTRACT(meta, '$.social_media') = 1";
            return DB::select($query);
        } else {
            $userId = Auth::id();
            $query = "SELECT platforms.id, platforms.name
                      FROM platforms
                      INNER JOIN user_platform ON user_platform.platform_id = platforms.id
                      WHERE user_platform.user_id = ? 
                      AND JSON_EXTRACT(platforms.meta, '$.social_media') = 1";
            return DB::select($query, [$userId]);
        }
    }
    
    public function getSocialMediaForPlatform($platformId)
    {
        $query = "SELECT * FROM {$this->table} WHERE platform_id = ?";
        $result = DB::select($query, [$platformId]);
        return $result ? $result[0] : null;
    }
}
