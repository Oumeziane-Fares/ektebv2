<?php

use App\Http\Controllers\Settings\PasswordController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\UserSettingsController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Settings\AppearanceController;
use Inertia\Inertia;

Route::middleware(['auth', 'verified'])->group(function () {
    // Default user settings route redirects to profile
    Route::get('/user_settings', [UserSettingsController::class, 'profileIndex'])
        ->name('user_settings.index');

    // Profile settings
    Route::get('/user_settings/profile', [UserSettingsController::class, 'profileIndex'])
        ->name('user_settings.profile');
    Route::post('/user_settings/profile', [UserSettingsController::class, 'profileUpdate'])
        ->name('user_settings.profile.update');

    // Password settings
    Route::get('/user_settings/password', [UserSettingsController::class, 'passwordIndex'])
        ->name('user_settings.password');
    Route::post('/user_settings/password', [UserSettingsController::class, 'passwordUpdate'])
        ->name('user_settings.password.update');

    // Appearance settings
    Route::get('/user_settings/appearance', [UserSettingsController::class, 'appearanceIndex'])
        ->name('user_settings.appearance');
    Route::post('/user_settings/appearance', [UserSettingsController::class, 'appearanceUpdate'])
        ->name('user_settings.appearance.update');

    // Language settings
    Route::get('/user_settings/language', [UserSettingsController::class, 'languageIndex'])
        ->name('user_settings.language');
    Route::post('/user_settings/language', [UserSettingsController::class, 'languageUpdate'])
        ->name('user_settings.language.update');

    // Preferences settings
    Route::get('/user_settings/preferences', [UserSettingsController::class, 'preferencesIndex'])
        ->name('user_settings.preferences');
    Route::post('/user_settings/preferences', [UserSettingsController::class, 'preferencesUpdate'])
        ->name('user_settings.preferences.update');
});