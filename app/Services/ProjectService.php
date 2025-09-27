<?php

namespace App\Services;

use App\Models\ProjectModel;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ProjectService
{
    /**
     * Get customers for dropdown
     * 
     * @return array
     */
    public function getCustomersForDropdown(): array
    {
        return ProjectModel::getCustomersForDropdown();
    }

    /**
     * Validate project creation data
     * 
     * @param array $data Project data
     * @return array Validated data
     */
    public function validateProjectCreation(array $data): array
    {
        // Pre-process date field if it's an array
        if (isset($data['date']) && is_array($data['date'])) {
            $data['date'] = $data['date'][0] ?? '';
        }
        
        $rules = [
            'videoUrl' => 'required|url',
            'startTime' => 'required|string',
            'endTime' => 'required|string',
            'customerId' => 'required|exists:users,id,is_customer,1',
            'language' => 'required|string|max:10',
            'source' => 'required|string|max:255',
            'location' => 'required|string|max:255',
            'date' => 'required|date',
            'need_cut' => 'nullable|in:0,1',
            'need_analyze' => 'nullable|in:0,1',
            'need_translate' => 'nullable|in:0,1',
            'need_metadata' => 'nullable|in:0,1'
        ];

        $validator = validator($data, $rules);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return $validator->validated();
    }

    /**
     * Create a new project
     * 
     * @param array $data Form data
     * @param int $userId Current user ID
     * @return bool Success or failure
     */
    public function createProject(array $data, int $userId): bool
    {
        try {
            // Validate the input data
            $validatedData = $this->validateProjectCreation($data);
            
            // Transform front-end field names to database field names
            $projectData = [
                'user_id' => $userId,
                'customer_id' => $validatedData['customerId'],
                'original_lang' => $validatedData['language'],
                'source' => $validatedData['source'],
                'date' => $validatedData['date'],
                'location' => $validatedData['location'],
                'start_time' => $validatedData['startTime'],
                'end_time' => $validatedData['endTime'],
                'source_url' => $validatedData['videoUrl'],
                'need_cut' => $validatedData['need_cut'] ?? 1,
                'need_analyze' => $validatedData['need_analyze'] ?? 1,
                'need_translate' => $validatedData['need_translate'] ?? 1,
                'need_metadata' => $validatedData['need_metadata'] ?? 1
            ];

            // Create the project
            $result = ProjectModel::createProject($projectData);
            
            // If project was created successfully, get the project ID and dispatch the video upload job
            if ($result) {
                // Get the last inserted project ID
                $projectId = DB::getPdo()->lastInsertId();
                
                
                // Dispatch the job to download and upload video to S3
                \App\Jobs\DownloadUrlThenUploadToS3::dispatch($projectId, $validatedData['videoUrl']);
            }
            
            return $result;
        } catch (ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            throw $e;
        }
    }
}