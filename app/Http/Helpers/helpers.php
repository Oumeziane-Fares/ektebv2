<?php

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;



    
    
    // Check if user is admin
    function isAdmin(int $userId): bool
    {
        $query = "SELECT * FROM users WHERE is_admin = 1 AND id = ?";
        $result = DB::select($query, [$userId]);
    
        if (empty($result)) {
            return false;
        } else {
            return true;
        }       
    
    }
    
    
    
    // Check if user has specific roles (or admin)
    function hasPermission(int $userId, array $roles = []): bool
    {
        // role mapping
        $rolesMap = [
            'owner'       => 1,
            'coordinator' => 2,
            'editor'      => 3,
        ];
    
        if (!$userId) return false;
    
        // admin has full access
        if (isAdmin($userId)) {
            return true;
        }
    
        // convert role names to ids
        $allowedRoleIds = [];
        foreach ($roles as $role) {
            if (isset($rolesMap[$role])) {
                $allowedRoleIds[] = $rolesMap[$role];
            }
        }
    
        if (empty($allowedRoleIds)) {
            return false;
        }
    
        // check if user has one of the allowed roles
        $placeholders = implode(',', array_fill(0, count($allowedRoleIds), '?'));
        $query = "
            SELECT COUNT(*) as cnt
            FROM user_platform
            WHERE user_id = ?
            AND role IN ($placeholders)
        ";
        $params = array_merge([$userId], $allowedRoleIds);
        $check = DB::select($query, $params);
    
        return $check[0]->cnt > 0;
    }
    