<?php

namespace App\Services;

use App\Models\PlatformModel;

class PlatformService
{
    protected $platformModel;

    public function __construct(PlatformModel $platformModel)
    {
        $this->platformModel = $platformModel;
    }

    public function getAllPlatforms()
    {
        return $this->platformModel->getAll();
    }

    public function getPlatformById($id)
    {
        return $this->platformModel->getById($id);
    }

    public function createPlatform($name, $meta)
    {
        // Ensure meta has the required structure
        $meta = $this->ensureMetaStructure($meta);
        
        return $this->platformModel->create($name, $meta);
    }

    public function updatePlatform($id, $name, $meta)
    {
        // Get existing platform to preserve any missing meta fields
        $platform = $this->getPlatformById($id);
        if (!$platform) {
            return false;
        }
        
        $existingMeta = json_decode($platform->meta, true) ?? [];
        $updatedMeta = array_merge($existingMeta, $meta);
        
        return $this->platformModel->update($id, $name, $updatedMeta);
    }

    public function deletePlatform($id)
    {
        return $this->platformModel->delete($id);
    }
    
    /**
     * Ensure the meta structure has all required fields
     */
    private function ensureMetaStructure($meta)
    {
        $defaultMeta = [
            'display_name' => '',
            'videos' => 0,
            'video_feed' => 0,
            'shorts' => 0,
            'articles' => 0,
            'article_feed' => 0,
            'covers' => 0,
            'tasks' => 0,
            'compare' => 0,
            'articles_prompt' => '',
            'format_date' => 'dd.mm.yyyy'
        ];
        
        return array_merge($defaultMeta, $meta);
    }
}
