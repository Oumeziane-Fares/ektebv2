<?php

namespace App\Services;

use App\Models\SocialMediaModel;

class SocialMediaService
{
    protected $socialMediaModel;

    public function __construct(SocialMediaModel $socialMediaModel)
    {
        $this->socialMediaModel = $socialMediaModel;
    }

    public function getAllSocialMedia()
    {
        return $this->socialMediaModel->getAll();
    }

    public function getSocialMediaById($id)
    {
        return $this->socialMediaModel->getById($id);
    }

    public function createSocialMedia($data)
    {
        return $this->socialMediaModel->create($data);
    }

    public function updateSocialMedia($id, $data)
    {
        return $this->socialMediaModel->update($id, $data);
    }

    public function deleteSocialMedia($id)
    {
        return $this->socialMediaModel->delete($id);
    }
    
    public function getPlatforms()
    {
        return $this->socialMediaModel->getPlatforms();
    }
    
    public function getSocialMediaForPlatform($platformId)
    {
        return $this->socialMediaModel->getSocialMediaForPlatform($platformId);
    }
}
