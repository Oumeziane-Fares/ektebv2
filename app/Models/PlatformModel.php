<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class PlatformModel
{
    protected $table = 'platforms';

    public function getAll()
    {
        $sql = "SELECT id, name, meta FROM {$this->table}";
        return DB::select($sql);
    }

    public function getById($id)
    {
        $sql = "SELECT id, name, meta FROM {$this->table} WHERE id = ?";
        $result = DB::select($sql, [$id]);
        
        return $result ? $result[0] : null;
    }

    public function create($name, $meta)
    {
        $sql = "INSERT INTO {$this->table} (name, meta) VALUES (?, ?)";
        return DB::insert($sql, [
            $name,
            json_encode($meta)
        ]);
    }

    public function update($id, $name, $meta)
    {
        $sql = "UPDATE {$this->table} SET name = ?, meta = ? WHERE id = ?";
        return DB::update($sql, [
            $name,
            json_encode($meta),
            $id
        ]);
    }

    public function delete($id)
    {
        // Delete related user_platform records first
        $sql = "DELETE FROM user_platform WHERE platform_id = ?";
        DB::delete($sql, [$id]);
        
        // Delete related projects records
        $sql = "DELETE FROM videos WHERE platform_id = ?";
        DB::delete($sql, [$id]);
        
        // Finally delete the platform record
        $sql = "DELETE FROM {$this->table} WHERE id = ?";
        return DB::delete($sql, [$id]);
    }
}
