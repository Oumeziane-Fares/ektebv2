<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class UserModel extends Authenticatable
{
    use HasFactory, Notifiable;

    // Table name
    protected $table = 'users';

    // Mass assignable fields
    protected $fillable = [
        'name',
        'display_name',
        'email',
        'password',
        'language',
        'theme',
        'translate_language',
        'root_id',
        'logo_url',
    ];

    // Hidden fields for arrays/JSON
    protected $hidden = [
        'password',
        'remember_token',
    ];

    // Attribute casts
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'theme' => 'integer',
        ];
    }

    // Get user language from language column
    public function getUserLanguage()
    {
        $query = 'SELECT language FROM users WHERE id = ? LIMIT 1';
        $row = \DB::selectOne($query, [$this->id]);
        return $row?->language;
    }
    

    // Get user theme
    public function getUserTheme()
    {
        // 1 = light, 0 = dark
        $themeValue = $this->theme ?? 1; // default to light (1)
        return $themeValue == 1 ? 'light' : 'dark';
    }
} 