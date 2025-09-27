<?php

// namespace App\Http\Controllers;

// use App\Models\UserSettings\LanguageModel;
// use Illuminate\Http\Request;
// use Illuminate\Support\Facades\Auth;
// use Illuminate\Support\Facades\DB;

// class UserLanguageController extends Controller
// {
//     public function show(Request $request)
//     {
//         $userId = Auth::id();
//         if (!$userId) {
//             return response()->json(['error' => 'unauthenticated'], 401);
//         }
//         try {
//             $model = new LanguageModel();
//             $lang = $model->getWebsiteLanguageForUser((int) $userId);
//             return response()->json(['language' => $lang], 200);
//         } catch (\Throwable $e) {
//             // Extra debug: current database and users table columns
//             $dbName = null;
//             $columns = [];
//             try {
//                 $dbName = DB::select('SELECT DATABASE() AS db');
//                 $columns = DB::select('SHOW COLUMNS FROM `users`');
//             } catch (\Throwable $_) {}
//             return response()->json([
//                 'error' => 'server_error',
//                 'message' => $e->getMessage(),
//                 'database' => $dbName,
//                 'users_columns' => $columns,
//             ], 500);
//         }
//     }
// }


