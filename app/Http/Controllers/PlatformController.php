<?php

namespace App\Http\Controllers;

use App\Services\PlatformService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class PlatformController extends Controller
{
    protected $platformService;

    public function __construct(PlatformService $platformService)
    {
        $this->platformService = $platformService;
    }

    public function index()
    {
        $platforms = $this->platformService->getAllPlatforms();
        
        // Convert meta from JSON string to array for each platform
        foreach ($platforms as $platform) {
            $platform->meta = json_decode($platform->meta, true);
        }
        
        return Inertia::render('platforms/index', [
            'platforms' => $platforms
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'meta.display_name' => 'required|string|max:255',
            'meta.format_date' => 'required|string',
        ]);

        if ($validator->fails()) {
            return redirect()->back()->withErrors($validator)->withInput()
                ->with('message', [
                    'type' => 'error',
                    'titleKey' => 'alerts.errorTitle',
                    'messageKey' => 'platforms.createError',
                ]);
        }

        $this->platformService->createPlatform(
            $request->name,
            $request->meta
        );

        return redirect()->route('platforms.index')->with('message', [
            'type' => 'success',
            'titleKey' => 'alerts.successTitle',
            'messageKey' => 'platforms.createSuccess',
        ]);
    }

    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'meta.display_name' => 'required|string|max:255',
            'meta.format_date' => 'required|string',
        ]);

        if ($validator->fails()) {
            return redirect()->back()->withErrors($validator)->withInput()
                ->with('message', [
                    'type' => 'error',
                    'titleKey' => 'alerts.errorTitle',
                    'messageKey' => 'platforms.updateError',
                ]);
        }

        $this->platformService->updatePlatform(
            $id,
            $request->name,
            $request->meta
        );

        return redirect()->route('platforms.index')->with('message', [
            'type' => 'success',
            'titleKey' => 'alerts.successTitle',
            'messageKey' => 'platforms.updateSuccess',
        ]);
    }

    public function destroy($id)
    {
        $this->platformService->deletePlatform($id);
        
        return redirect()->route('platforms.index')->with('message', [
            'type' => 'success',
            'titleKey' => 'alerts.successTitle',
            'messageKey' => 'platforms.deleteSuccess',
        ]);
    }
}
