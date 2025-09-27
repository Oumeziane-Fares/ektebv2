<?php

namespace App\Http\Controllers;

use App\Services\SocialMediaService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class SocialMediaController extends Controller
{
    protected $socialMediaService;

    public function __construct(SocialMediaService $socialMediaService)
    {
        $this->socialMediaService = $socialMediaService;
    }

    public function index()
    {
        $socialMedia = $this->socialMediaService->getAllSocialMedia();
        $platforms = $this->socialMediaService->getPlatforms();
        
        return Inertia::render('social_media/index', [
            'socialMedia' => $socialMedia,
            'platforms' => $platforms
        ]);
    }

    public function create()
    {
        $platforms = $this->socialMediaService->getPlatforms();
        
        return Inertia::render('social_media/create', [
            'platforms' => $platforms
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'platform_id' => 'required|integer',
            'brand_id' => 'nullable|integer',
            'facebook_id' => 'nullable|string|max:255',
            'instagram_id' => 'nullable|string|max:255',
            'twitter_id' => 'nullable|string|max:255',
            'tiktok_id' => 'nullable|string|max:255',
            'youtube_id' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return redirect()->back()->withErrors($validator)->withInput()
                ->with('message', [
                    'type' => 'error',
                    'titleKey' => 'alerts.errorTitle',
                    'messageKey' => 'socialMedia.createError',
                ]);
        }

        $this->socialMediaService->createSocialMedia($request->all());

        return redirect()->route('social-media.index')->with('message', [
            'type' => 'success',
            'titleKey' => 'alerts.successTitle',
            'messageKey' => 'socialMedia.createSuccess',
        ]);
    }

    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'platform_id' => 'required|integer',
            'brand_id' => 'nullable|integer',
            'facebook_id' => 'nullable|string|max:255',
            'instagram_id' => 'nullable|string|max:255',
            'twitter_id' => 'nullable|string|max:255',
            'tiktok_id' => 'nullable|string|max:255',
            'youtube_id' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $this->socialMediaService->updateSocialMedia($id, $request->all());

        return response()->json([
            'success' => true,
            'message' => 'Social media updated successfully'
        ]);
    }

    public function destroy($id)
    {
        $this->socialMediaService->deleteSocialMedia($id);
        
        return redirect()->route('social-media.index')->with('message', [
            'type' => 'success',
            'titleKey' => 'alerts.successTitle',
            'messageKey' => 'socialMedia.deleteSuccess',
        ]);
    }
}
