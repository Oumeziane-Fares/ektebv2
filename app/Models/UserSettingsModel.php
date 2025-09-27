<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

/**
 * Consolidated model for all user settings operations using raw SQL.
 */
class UserSettingsModel
{
    /**
     * Fetch a user by id using a raw SELECT query.
     */
    public function findUserById(int $userId): ?object
    {
        $query = 'SELECT id, name, email FROM users WHERE id = ? LIMIT 1';
        $rows = DB::select($query, [$userId]);
        return $rows[0] ?? null;
    }

    /**
     * Update only user name using a raw UPDATE query.
     * Returns affected rows count.
     */
    public function updateUserName(int $userId, string $name): int
    {
        $query = 'UPDATE users SET name = ?, updated_at = ? WHERE id = ?';
        return DB::update($query, [$name, now(), $userId]);
    }

    /**
     * Update theme column to 1 (light) or 0 (dark) for the user.
     */
    public function updateTheme(int $userId, int $theme): int
    {
        $query = 'UPDATE users SET theme = ?, updated_at = ? WHERE id = ?';
        return DB::update($query, [$theme, now(), $userId]);
    }

    /**
     * Returns language exactly as stored for the given user id, or null if missing.
     */
    public function getWebsiteLanguageForUser(int $userId): ?string
    {
        $query = 'SELECT language FROM users WHERE id = ? LIMIT 1';
        $row = DB::selectOne($query, [$userId]);
        return $row?->language ?? null;
    }

    /**
     * Update language for the given user id.
     */
    public function updateWebsiteLanguageForUser(int $userId, string $language): int
    {
        return DB::update('UPDATE users SET language = ?, updated_at = ? WHERE id = ?', [
            $language,
            now(),
            $userId,
        ]);
    }

    /**
     * Fetch password hash for a user.
     */
    public function getUserPasswordHash(int $userId): ?string
    {
        $query = 'SELECT password FROM users WHERE id = ? LIMIT 1';
        $rows = DB::select($query, [$userId]);
        return $rows[0]->password ?? null;
    }

    /**
     * Update user password hash.
     */
    public function updateUserPassword(int $userId, string $hashedPassword): int
    {
        $query = 'UPDATE users SET password = ?, updated_at = ? WHERE id = ?';
        return DB::update($query, [$hashedPassword, now(), $userId]);
    }

    /**
     * Update translate_language and date_format for the given user id.
     */
    public function updatePreferences(int $userId, string $translateLanguage, string $dateFormat): int
    {
        $query = 'UPDATE users SET translate_language = ?, date_format = ?, updated_at = ? WHERE id = ?';
        return DB::update($query, [$translateLanguage, $dateFormat, now(), $userId]);
    }
}
