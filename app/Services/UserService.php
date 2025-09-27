<?php

namespace App\Services;

use App\Models\UserModel;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;

class UserService
{
    // Get active users with pagination
    public function getUsersForTable($page = 1): array
    {
        $users = UserModel::getActiveUsers($page);
        $totalUsers = UserModel::getActiveUsersCount();
        $perPage = 30; // Same as UserModel
        $totalPages = ceil($totalUsers / $perPage);

        return [
            'users' => $users,
            'pagination' => [
                'current_page' => $page,
                'per_page' => $perPage,
                'total' => $totalUsers,
                'total_pages' => $totalPages
            ]
        ];
    }

    // Validate user creation data
    public function validateUserCreation($data)
    {
        $rules = [
            'name' => 'required|string|max:255',
            'display_name' => 'required|string|max:100',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'user_language' => 'required|in:ar,en,tr',
            'theme' => 'required|in:0,1',
            'is_customer' => 'required|in:0,1',
        ];

        // Add conditional validation for language field when is_customer is 1
        if (isset($data['is_customer']) && $data['is_customer'] == 1) {
            $rules['language'] = 'required|string|max:2';
            if (isset($data['logo_url'])) {
                $rules['logo_url'] = 'nullable|url|max:255';
            }
        }

        $validator = validator($data, $rules);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return $validator->validated();
    }

    // Create a new user
    public function createUser(array $data): bool
    {
        $validatedData = $this->validateUserCreation($data);
        return UserModel::createUser($validatedData);
    }

    // Get user by ID
    public function getUserById($id)
    {
        return UserModel::getUserById($id);
    }

    // Validate user update data
    public function validateUserUpdate(array $data, $userId): array
    {
        $rules = [
            'name' => 'required|string|max:255',
            'display_name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $userId,
            'user_language' => 'required|in:ar,en,tr',
            'theme' => 'required|in:0,1',
            'is_customer' => 'required|in:0,1',
        ];

        // Add password validation only if password is provided
        if (!empty($data['password'])) {
            $rules['password'] = 'string|min:8|confirmed';
        }

        // Add conditional validation for language field when is_customer is 1
        if (isset($data['is_customer']) && $data['is_customer'] == 1) {
            $rules['language'] = 'required|string|max:10';
            if (isset($data['logo_url'])) {
                $rules['logo_url'] = 'nullable|url|max:2048';
            }
        }

        $validator = validator($data, $rules);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return $validator->validated();
    }

    // Update an existing user
    public function updateUser($id, array $data): bool
    {
        $validatedData = $this->validateUserUpdate($data, $id);
        
        // Remove password fields if not provided
        if (empty($validatedData['password'])) {
            unset($validatedData['password']);
            unset($validatedData['password_confirmation']);
        }

        return UserModel::updateUser($id, $validatedData);
    }

    // Soft delete a user
    public function softDeleteUser($id): bool
    {
        try {
            // Check if user exists
            $user = UserModel::getUserById($id);
            if (!$user) {
                return false;
            }

            return UserModel::softDeleteUser($id);
        } catch (\Exception $e) {
            return false;
        }
    }

    /**
     * Validate a logo file
     *
     * @param UploadedFile|null $file The uploaded file
     * @return array ['valid' => bool, 'message' => string, 'key' => string]
     */
    public function validateLogo(?UploadedFile $file): array
    {
        if (!$file) {
            return ['valid' => false, 'key' => 'messages.error.noFileProvided'];
        }

        // Check file size (2MB = 2 * 1024 * 1024 bytes)
        $maxSize = 2 * 1024 * 1024; // 2MB
        if ($file->getSize() > $maxSize) {
            return [
                'valid' => false, 
                'key' => 'messages.error.imageTooLarge'
            ];
        }
        
        // Check file type
        $allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!in_array($file->getMimeType(), $allowedMimeTypes)) {
            return [
                'valid' => false, 
                'key' => 'messages.error.invalidImageType'
            ];
        }

        return ['valid' => true, 'message' => '', 'key' => ''];
    }
}