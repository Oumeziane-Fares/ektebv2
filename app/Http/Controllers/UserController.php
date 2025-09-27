<?php

namespace App\Http\Controllers;

use App\Services\UserService;
use App\Services\UtilitiesService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log;

class UserController extends Controller
{
    // Display a listing of the users
    public function index(Request $request)
    {
        $userService = new UserService();
        $page = $request->get('page', 1);
        $result = $userService->getUsersForTable($page);

        return Inertia::render('users/index', [
            'users' => $result['users'],
            'pagination' => $result['pagination']
        ]);
    }

    // Show the form for creating a new user
    public function create()
    {
        return Inertia::render('users/create');
    }

    // Store a newly created user
    public function store(Request $request)
    {
        $data = $request->all();
        
        // Handle logo upload for customers
        if ($request->hasFile('logo') && !empty($data['is_customer']) && $data['is_customer'] == 1) {
            try {
                $logoFile = $request->file('logo');
                
                // Validate the logo file
                $userService = new UserService();
                $validation = $userService->validateLogo($logoFile);
                
                if (!$validation['valid']) {
                    session()->flash('message', [
                        'type' => 'error',
                        'key' => $validation['key']
                    ]);
                    return redirect()->back()->withInput();
                }
                
                $uploadService = new UtilitiesService();
                $logoUrl = $uploadService->uploadToS3($logoFile->getPathname(), 'ekteb2/customer_logos');
                $data['logo_url'] = $logoUrl;
                
 
            } catch (\Exception $e) {
                
                session()->flash('message', [
                    'type' => 'error',
                    'key' => 'messages.error.logoUploadFailed',
                    'text' => $e->getMessage()
                ]);
                
                return redirect()->back()->withInput();
            }
        }
        
        $userService = new UserService();
        
        try {
            $result = $userService->createUser($data);
            
            session()->flash('message', [
                'type' => 'success',
                'key' => 'messages.success.userCreated'
            ]);
        } catch (\Exception $e) {
            Log::error('Error creating user', [
                'error' => $e->getMessage(),
                'user_email' => $data['email'] ?? 'unknown'
            ]);
            
            session()->flash('message', [
                'type' => 'error',
                'key' => 'messages.error.userCreateFailed',
                'text' => $e->getMessage()
            ]);
        }
        
        return redirect()->route('users.index');
    }
    

    // Show the form for editing the specified user
    public function edit($id)
    {
        $userService = new UserService();
        $user = $userService->getUserById($id);

        if (!$user) {
            abort(404);
        }

        return Inertia::render('users/edit', [
            'user' => $user
        ]);
    }

    // Update the specified user
    public function update(Request $request, $id)
    {
        $data = $request->all();
        
        // Handle logo upload for customers
        if ($request->hasFile('logo') && !empty($data['is_customer']) && $data['is_customer'] == 1) {
            try {
                $logoFile = $request->file('logo');
                
                // Validate the logo file
                $userService = new UserService();
                $validation = $userService->validateLogo($logoFile);
                
                if (!$validation['valid']) {
                    session()->flash('message', [
                        'type' => 'error',
                        'key' => $validation['key'],
                        'text' => $validation['message']
                    ]);
                    return redirect()->back()->withInput();
                }
                
                $uploadService = new UtilitiesService();
                $logoUrl = $uploadService->uploadToS3($logoFile, 'ekteb2/customer_logos');
                $data['logo_url'] = $logoUrl;
                

            } catch (\Exception $e) {
                Log::error('Error uploading logo to S3 during user update', [
                    'error' => $e->getMessage(),
                    'user_id' => $id
                ]);
                
                session()->flash('message', [
                    'type' => 'error',
                    'key' => 'messages.error.logoUploadFailed',
                    'text' => $e->getMessage()
                ]);
                
                return redirect()->back()->withInput();
            }
        }
        
        $userService = new UserService();
        
        try {
            $result = $userService->updateUser($id, $data);
            
            session()->flash('message', [
                'type' => 'success',
                'key' => 'messages.success.userUpdated'
            ]);
        } catch (\Exception $e) {

            
            session()->flash('message', [
                'type' => 'error',
                'key' => 'messages.error.userUpdateFailed',
                'text' => $e->getMessage()
            ]);
        }
        
        return redirect()->route('users.index');
    }

    // Soft delete the specified user
    public function delete(Request $request, $id)
    {
        $userService = new UserService();
        $result = $userService->softDeleteUser($id);

        if ($result) {
            session()->flash('message', [
                'type' => 'success',
                'key' => 'messages.success.userDeleted'
            ]);
        } else {
            session()->flash('message', [
                'type' => 'error',
                'key' => 'messages.error.userDeleteFailed'
            ]);
        }
        
        return redirect()->route('users.index');
    }
}