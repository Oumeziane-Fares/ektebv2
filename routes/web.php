<?php

use App\Http\Controllers\ArticleController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PlatformController;
use App\Http\Controllers\SocialMediaController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\VideoController;
use App\Http\Controllers\VideoFeedController;
use App\Http\Controllers\UserLanguageController;
use App\Http\Controllers\UserSettingsController;
use App\Http\Controllers\SrtController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get('/', function () {
    return Inertia::render('welcome');
});

// Public share route - no auth required
Route::get('/share/{id}', [VideoController::class, 'share'])->name('videos.share');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    
    ////////////////////////////////////////////////////////////
    // Video routes
    ////////////////////////////////////////////////////////////
    
    // create routes
    Route::get('/videos/create', [VideoController::class, 'create'])->name('videos.create');
    Route::get('/api/video-duration', [VideoController::class, 'videoDuration'])->name('api.video-duration');
    Route::post('/videos/store', [VideoController::class, 'store'])->name('videos.store');

    // index routes
    Route::get('/videos/index', [VideoController::class, 'index'])->name('videos.index');
    // Route::post('/videos/upload', [VideoController::class, 'upload'])->name('videos.upload');
    Route::delete('/videos/delete', [VideoController::class, 'deleteVideos'])->name('videos.delete');
    Route::get('/videos/retry-process/{id}', [VideoController::class, 'retryProcess'])->name('videos.retry-process');

    // Manual Montage routes
    Route::get('/videos/manual/{id}', [VideoController::class, 'manual'])->name('videos.manual');
    Route::post('/videos/{id}/upload-manual-montage-files', [VideoController::class, 'uploadManualMontageFiles'])->name('videos.upload-manual-montage-files');

    // Route::post('/videos/{id}/update-meta', [VideoController::class, 'updateVideoInfo'])->name('videos.updateMeta');
    Route::post('/videos/{id}/update-video-info', [VideoController::class, 'updateVideoInfo'])->name('videos.update-video-info');
    Route::get('/videos/results/{id}', [VideoController::class, 'results'])->name('videos.results');
    Route::get('/videos/social-media-share/{id}', [VideoController::class, 'socialMediaShare'])->name('videos.social-media-share');
    Route::post('/videos/social-media-publish', [VideoController::class, 'publishToSocialMedia'])->name('videos.social-media-publish');
    Route::post('/videos/send-to-montage', [VideoController::class, 'sendToMontageApi'])->name('videos.send-to-montage');
    Route::post('/videos/{id}/replace-subtitle', [VideoController::class, 'replaceSubtitleFile'])->name('videos.replace-subtitle');
    Route::post('/videos/{id}/add-cover', [VideoController::class, 'addCover'])->name('videos.add-cover');
    Route::post('/videos/{id}/delete-cover', [VideoController::class, 'deleteCover'])->name('videos.delete-cover');
    Route::get('/videos/{id}/download-subtitle/{type}', [VideoController::class, 'downloadSubtitle'])->name('videos.download-subtitle');
    // Route::post('/videos/{id}/update-final-files', [VideoController::class, 'updateVideoInfo'])->name('videos.update-final-files');
    Route::post('/videos/{id}/add-chat-message', [VideoController::class, 'addChatMessage'])->name('videos.add-chat-message');
    Route::post('/videos/{id}/chat-upload-image', [VideoController::class, 'chatUploadImage'])->name('videos.chat-upload-image');
    Route::get('/videos/forbidden', [VideoController::class, 'forbidden'])->name('videos.forbidden');
        Route::get('/videos/index-test-videos', [VideoController::class, 'indexTestVideos'])->name('videos.index-test-videos');






    
    ////////////////////////////////////////////////////////////
    // Article routes
    ////////////////////////////////////////////////////////////

    // Article routes
    Route::get('/articles/create', [ArticleController::class, 'create'])->name('articles.create');
    Route::get('/articles/index', [ArticleController::class, 'index'])->name('articles.index');
    Route::post('/articles', [ArticleController::class, 'store'])->name('articles.store');
    Route::post('/articles/extract-text', [ArticleController::class, 'extractText'])->name('articles.extract-text');
    Route::get('/articles/results/{id}', [ArticleController::class, 'results'])->name('articles.results');
    Route::post('/articles/{id}', [ArticleController::class, 'update'])->name('articles.update');
    
    
    ////////////////////////////////////////////////////////////
    // user routes
    ////////////////////////////////////////////////////////////
    // User language routes
    Route::post('/user/language', [UserLanguageController::class, 'update'])->name('user-language.update');
    

    
    ////////////////////////////////////////////////////////////
    // proxy routes
    ////////////////////////////////////////////////////////////


    // API proxy routes
    Route::post('/api/fetch-srt-content', [SrtController::class, 'fetchContent'])->name('api.fetch-srt-content');
    Route::get('/api/proxy-image', [VideoController::class, 'proxyImage'])->name('api.proxy-image');
    Route::get('/api/proxy-video', [VideoController::class, 'proxyVideo'])->name('api.proxy-video');
    

        
    ////////////////////////////////////////////////////////////
    // crop routes
    ////////////////////////////////////////////////////////////


    // Video processing routes - using direct path
    Route::post('/videos/crop', [VideoController::class, 'cropVideo'])->name('videos.crop');
    

    
        
    ////////////////////////////////////////////////////////////
    // video feed routes
    ////////////////////////////////////////////////////////////


    // Video Feed routes
    Route::get('/videos/feed/create', [VideoFeedController::class, 'create'])->name('videos.feed.create');
    Route::get('/videos/feed/index', [VideoFeedController::class, 'index'])->name('videos.feed.index');
    Route::post('/videos/feed/store', [VideoFeedController::class, 'store'])->name('videos.feed.store');
    Route::get('/videos/feed/control', [VideoFeedController::class, 'control'])->name('videos.feed.control');
    Route::get('/api/videos/feed', [VideoFeedController::class, 'getFeeds'])->name('api.videos.feed');
    Route::post('/api/videos/feed/update', [VideoFeedController::class, 'updateFeeds'])->name('api.videos.feed.update');
    Route::delete('/api/videos/feed', [VideoFeedController::class, 'deleteFeeds'])->name('api.videos.feed.delete');
    Route::get('/api/platforms', [VideoController::class, 'getPlatforms'])->name('api.platforms');
    

            
    ////////////////////////////////////////////////////////////
    // platform routes
    ////////////////////////////////////////////////////////////



    // Platform routes
    Route::get('/platforms', [PlatformController::class, 'index'])->name('platforms.index');
    Route::post('/platforms', [PlatformController::class, 'store'])->name('platforms.store');
    Route::put('/platforms/{id}', [PlatformController::class, 'update'])->name('platforms.update');
    Route::delete('/platforms/{id}', [PlatformController::class, 'destroy'])->name('platforms.destroy');
    

            
    ////////////////////////////////////////////////////////////
    // social media routes
    ////////////////////////////////////////////////////////////



    // Social Media routes
    Route::get('/social-media/index', [SocialMediaController::class, 'index'])->name('social-media.index');
    Route::get('/social-media/create', [SocialMediaController::class, 'create'])->name('social-media.create');
    Route::post('/social-media', [SocialMediaController::class, 'store'])->name('social-media.store');
    Route::put('/social-media/{id}', [SocialMediaController::class, 'update'])->name('social-media.update');
    Route::delete('/social-media/{id}', [SocialMediaController::class, 'destroy'])->name('social-media.destroy');
    

    ////////////////////////////////////////////////////////////
    // tasks routes
    ////////////////////////////////////////////////////////////



    // Task routes
    Route::get('/tasks/index', [TaskController::class, 'index'])->name('tasks.index');
    Route::get('/tasks/create', [TaskController::class, 'create'])->name('tasks.create');
    Route::get('/tasks/{id}', [TaskController::class, 'show'])->name('tasks.show')->where('id', '[0-9]+');
    Route::post('/tasks', [TaskController::class, 'store'])->name('tasks.store');
    Route::delete('/tasks/{id}', [TaskController::class, 'destroy'])->name('tasks.destroy');
    Route::post('/tasks/{id}/status', [TaskController::class, 'updateStatus'])->name('tasks.update-status');
    Route::post('/tasks/{id}/files', [TaskController::class, 'addFiles'])->name('tasks.add-files');
    Route::post('/tasks/{id}/chat', [TaskController::class, 'addChatMessage'])->name('tasks.add-chat-message');
    Route::get('/tasks/{id}/upload', [TaskController::class, 'upload'])->name('tasks.upload');
    Route::post('/tasks/{id}/update-final-files', [TaskController::class, 'updateFinalFiles'])->name('tasks.update-final-files');
});

require __DIR__.'/auth.php';
require __DIR__.'/settings.php';