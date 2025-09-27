<?php

namespace App\Services;

use App\Models\UserSettingsModel;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

/**
 * Consolidated service for all user settings operations.
 */
class UserSettingsService
{
    public function __construct(private readonly UserSettingsModel $model = new UserSettingsModel()) {}

    /**
     * Validate and update user profile.
     */
    public function updateProfile(int $userId, array $data): array
    {
        // Validate inputs (service layer rule per project convention)
        $validator = Validator::make($data, [
            'name' => ['required', 'string', 'min:2', 'max:100'],
        ]);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        $validated = $validator->validated();

        // Execute raw SQL via model
        $affected = $this->model->updateUserName($userId, $validated['name']);

        $user = $this->model->findUserById($userId);

        return [
            'updated' => $affected > 0,
            'user' => $user,
        ];
    }

    /**
     * Update user password.
     */
    public function updatePassword(int $userId, array $data): void
    {
        $validator = Validator::make($data, [
            'current_password' => ['required', 'string', 'min:6'],
            'password' => ['required', 'string', 'min:8'],
            'password_confirmation' => ['required', 'same:password'],
        ]);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        $validated = $validator->validated();

        $hash = $this->model->getUserPasswordHash($userId);
        if (!$hash || !Hash::check($validated['current_password'], $hash)) {
            $error = Validator::make([], []);
            $error->errors()->add('current_password', trans('validation.current_password'));
            throw new ValidationException($error);
        }

        $newHash = Hash::make($validated['password']);
        $this->model->updateUserPassword($userId, $newHash);
    }

    /**
     * Update theme setting for a user.
     */
    public function updateTheme(int $userId, array $data): void
    {
        $validator = Validator::make($data, [
            'theme' => ['required', 'integer', 'in:0,1'],
        ]);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        $theme = (int) $validator->validated()['theme'];
        $this->model->updateTheme($userId, $theme);
    }

    /**
     * Update language setting for a user.
     */
    public function updateLanguage(int $userId, array $data): void
    {
        $validator = Validator::make($data, [
            'language' => ['required', 'in:ar,en,tr'],
        ]);
        if ($validator->fails()) {
            throw new ValidationException($validator);
        }
        $language = $validator->validated()['language'];
        $this->model->updateWebsiteLanguageForUser($userId, $language);
    }

    /**
     * Update preferences for a user.
     */
    public function updatePreferences(int $userId, array $data): void
    {
        $validator = Validator::make($data, [
            'translate_language' => ['required', 'string', 'in:ar,en,tr,zh,es,hi,fr,ru,pt,de,ja,ko,it,tr,nl,sv,pl,uk,id,vi,th,fa,he,el,cs,ro,hu,da,fi,no,ms,fil'],
            'date_format' => ['required', 'string', 'in:DD/MM/YYYY,MM/DD/YYYY,YYYY-MM-DD,DD.MM.YYYY,YYYY/MM/DD'],
        ]);
        if ($validator->fails()) {
            throw new ValidationException($validator);
        }
        $validated = $validator->validated();
        $this->model->updatePreferences(
            $userId,
            $validated['translate_language'],
            $validated['date_format']
        );
    }
}
