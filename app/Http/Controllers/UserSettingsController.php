<?php

namespace App\Http\Controllers;

use App\Services\UserSettingsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Validation\ValidationException;

/**
 * Consolidated controller for all user settings operations.
 */
class UserSettingsController extends Controller
{
    public function __construct(private readonly UserSettingsService $service = new UserSettingsService()) {}

    /**
     * Render profile settings page.
     */
    public function profileIndex(Request $request): Response
    {
        return Inertia::render('user_settings/profile/index');
    }

    /**
     * Handle profile update request.
     */
    public function profileUpdate(Request $request): RedirectResponse
    {
        $userId = (int) $request->user()->id;
        $payload = $request->only(['name']);

        try {
            $this->service->updateProfile($userId, $payload);
            // Flash success message keys (frontend will translate)
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'success',
                'titleKey' => 'alerts.successTitle',
                'messageKey' => 'alerts.profileUpdateSuccess',
            ]);
            return back();
        } catch (ValidationException $e) {
            // Flash error message keys (frontend will translate)
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'error',
                'titleKey' => 'alerts.errorTitle',
                'messageKey' => 'alerts.profileUpdateError',
            ]);
            throw $e;
        }
    }

    /**
     * Render password settings page.
     */
    public function passwordIndex(): Response
    {
        return Inertia::render('user_settings/password/index');
    }

    /**
     * Handle password update request.
     */
    public function passwordUpdate(Request $request): RedirectResponse
    {
        $userId = (int) $request->user()->id;
        $payload = $request->only(['current_password', 'password', 'password_confirmation']);

        try {
            $this->service->updatePassword($userId, $payload);
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'success',
                'titleKey' => 'alerts.successTitle',
                'messageKey' => 'alerts.passwordUpdateSuccess',
            ]);
            return back();
        } catch (ValidationException $e) {
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'error',
                'titleKey' => 'alerts.errorTitle',
                'messageKey' => 'alerts.passwordUpdateError',
            ]);
            throw $e;
        }
    }

    /**
     * Render appearance settings page.
     */
    public function appearanceIndex(): Response
    {
        return Inertia::render('user_settings/appearance/index');
    }

    /**
     * Handle appearance update request.
     */
    public function appearanceUpdate(Request $request): RedirectResponse
    {
        $userId = (int) $request->user()->id;
        $payload = $request->only(['theme']);

        try {
            $this->service->updateTheme($userId, $payload);
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'success',
                'titleKey' => 'alerts.successTitle',
                'messageKey' => 'alerts.appearanceUpdateSuccess',
            ]);
            return back();
        } catch (ValidationException $e) {
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'error',
                'titleKey' => 'alerts.errorTitle',
                'messageKey' => 'alerts.appearanceUpdateError',
            ]);
            throw $e;
        }
    }

    /**
     * Render language settings page.
     */
    public function languageIndex(): Response
    {
        return Inertia::render('user_settings/language/index');
    }

    /**
     * Handle language update request.
     */
    public function languageUpdate(Request $request): RedirectResponse
    {
        $userId = (int) $request->user()->id;
        try {
            $this->service->updateLanguage($userId, [
                'language' => $request->input('language'),
            ]);
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'success',
                'titleKey' => 'alerts.successTitle',
                'messageKey' => 'alerts.languageUpdateSuccess',
            ]);
            return back();
        } catch (ValidationException $e) {
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'error',
                'titleKey' => 'alerts.errorTitle',
                'messageKey' => 'alerts.languageUpdateError',
            ]);
            throw $e;
        }
    }

    /**
     * Render preferences settings page.
     */
    public function preferencesIndex(): Response
    {
        return Inertia::render('user_settings/preferences/index');
    }

    /**
     * Handle preferences update request.
     */
    public function preferencesUpdate(Request $request): RedirectResponse
    {
        $userId = (int) $request->user()->id;
        try {
            $this->service->updatePreferences($userId, [
                'translate_language' => $request->input('translate_language'),
                'date_format' => $request->input('date_format'),
            ]);
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'success',
                'titleKey' => 'alerts.successTitle',
                'messageKey' => 'alerts.preferencesUpdateSuccess',
            ]);
            return back();
        } catch (ValidationException $e) {
            $request->session()->flash('message', [
                'id' => uniqid('', true),
                'type' => 'error',
                'titleKey' => 'alerts.errorTitle',
                'messageKey' => 'alerts.preferencesUpdateError',
            ]);
            throw $e;
        }
    }
}
