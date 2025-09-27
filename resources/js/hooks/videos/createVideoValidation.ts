// Importing necessary libraries
import { useForm } from 'react-hook-form';
import { router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getTodayDate, secondsToTime, isEndAfterStart, isValidTimeFormat } from '@/utils/timeUtils';

// Define types used in the form
type TimeSegment = {
  id: string;
  startTime: string; // hh:mm:ss 
  endTime: string;   // hh:mm:ss 
};

// Main interface for form state
type FormValues = {
  files: File[];                 // Array of video files
  urls: string[];                // Array of video URLs
  platforms: string[];           // platforms for the project
  srcLang: string;               // source language code
  sourceName: string;            // source name
  geoLocation: string;           // geographic location
  projectDate: string;           // project date in YYYY-MM-DD format
  timeSegments: TimeSegment[];   // time segments for video cutting
  skipCutting: boolean;          // skip video cutting
  skipTranscription: boolean;    // skip transcription
  directMontage: boolean;        // use direct montage
  autoCreateMetadata: boolean;   // auto create metadata
  title: string;                 // title of the video
  isTest: boolean;               // test mode flag for admin users
};

/**
 * Custom hook for managing video project creation form
 */
export default function useCreateVideoForm(isTestFromBackend?: boolean) {
  // Set up react-hook-form with default values
  const {
    control,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      files: [],
      urls: [],
      platforms: [],
      srcLang: 'ar',
      sourceName: '',
      geoLocation: '',
      projectDate: getTodayDate(),
      timeSegments: [{
        id: crypto.randomUUID ? crypto.randomUUID() : `segment-${Date.now()}`,
        startTime: '00:00:00',
        endTime: '01:00:00'
      }],
      skipCutting: true,
      skipTranscription: false,
      directMontage: false,
      autoCreateMetadata: true,
      title: '',
      isTest: false
    }
  });

  // State for tracking video duration fetching
  const [isFetchingDuration, setIsFetchingDuration] = useState(false);
  
  // Reference to video element for duration extraction
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Set isTest value based on backend value when component mounts or value changes
  useEffect(() => {
    if (typeof isTestFromBackend === 'boolean') {
      setValue('isTest', isTestFromBackend);
    }
  }, [isTestFromBackend, setValue]);

  // Current form values through watch hook
  const files = watch('files');
  const urls = watch('urls');
  const platforms = watch('platforms');
  const timeSegments = watch('timeSegments');
  const srcLang = watch('srcLang');
  const projectDate = watch('projectDate');
  const skipCutting = watch('skipCutting');
  const isTest = watch('isTest');

  // Calculate total number of sources (files + URLs)
  const totalSources = useMemo(() => files.length + urls.length, [files, urls]);

  // Check if multiple sources exist
  const hasMultipleSources = useMemo(() => totalSources > 1, [totalSources]);

  // Check if any time segment has end time before start time
  const endAfterStartError = useMemo(() => 
    timeSegments.some(segment => 
      !isEndAfterStart(segment.startTime, segment.endTime)
    ),
    [timeSegments]
  );

// Watch title changes
const title = watch('title');

// Uncheck autoCreateMetadata when title changes
useEffect(() => {
  if (title) {
    setValue('autoCreateMetadata', false);
  }
}, [title]);



  // Check if at least one media source is valid
  const hasValidMediaSource = useMemo(() => 
    files.length > 0 || urls.length > 0,
    [files, urls]
  );

  // Check if all time segments have valid time format
  const hasValidTimeFormat = useMemo(() => 
    timeSegments.every(segment => 
      isValidTimeFormat(segment.startTime) && isValidTimeFormat(segment.endTime)
    ),
    [timeSegments]
  );

  // Calculate total number of projects to be created
  const totalProjects = useMemo(() => {
    const sourcesCount = files.length + urls.length;
    const platformCount = platforms.length || 1;
    const segmentCount = hasMultipleSources ? 1 : timeSegments.length;
    
    return sourcesCount * platformCount * segmentCount;
  }, [files.length, urls.length, platforms.length, timeSegments.length, hasMultipleSources]);

  // Determine if start button should be disabled based on validation
  const isStartDisabled = useMemo(() => 
    !hasValidMediaSource ||     
    !srcLang ||                
    !projectDate ||           
    platforms.length === 0 ||  
    (!hasMultipleSources && endAfterStartError) ||
    !hasValidTimeFormat
  , [hasValidMediaSource, platforms, srcLang, hasValidTimeFormat, projectDate, hasMultipleSources, endAfterStartError]);
  
  // Hide time segments when multiple sources are present
  const hideTimeSegments = useMemo(() => hasMultipleSources, [hasMultipleSources]);

  // Effect to set default time segments when multiple sources
  useEffect(() => {
    if (hasMultipleSources) {
      setValue('timeSegments', [{
        id: crypto.randomUUID ? crypto.randomUUID() : `segment-${Date.now()}`,
        startTime: '00:00:00',
        endTime: '01:00:00'
      }]);
      setValue('skipCutting', true);
    }
  }, [hasMultipleSources, setValue]);

  /**
   * Extract duration from uploaded video file
   * @param file - video file to extract duration from
   */
  const getFileDuration = (file: File) => {
    if (!file.type.startsWith('video/')) return;
  
    // Create a hidden video element with only metadata to extract duration
    const video = document.createElement('video');
    video.preload = 'metadata';
    // Handle successful metadata loading
    video.onloadedmetadata = () => {
      const duration = secondsToTime(video.duration);
  
      // Update the first time segment's end time with video duration
      const segments = getValues('timeSegments');
      if (segments.length > 0 && !hasMultipleSources) {
        segments[0].endTime = duration;
        setValue('timeSegments', segments);
      }
  
      // Revoke the object URL to free up memory
      URL.revokeObjectURL(video.src);
    };
    // Set the video source to the file to start loading
    video.src = URL.createObjectURL(file);
  };

  /**
   * Extract duration from uploaded url
   * @param url - video url to extract duration from
   */
  // Effect to fetch video duration from URL sources
  useEffect(() => {
    if (urls.length === 0 || hasMultipleSources) return;
    
    const fetchDuration = async () => {
      const url = urls[0]?.trim();
      if (!url) return;
      
      try {
        setIsFetchingDuration(true);
        const resp = await fetch(`/api/video-duration?url=${encodeURIComponent(url)}`, {
          credentials: 'include',
          headers: { 'Accept': 'application/json' },
        });
        const data = await resp.json();
        
        // Update time segment with fetched duration
        if (resp.ok && typeof data?.len === 'string') {
          const updatedSegments = [...getValues('timeSegments')];
          if (updatedSegments.length > 0) {
            updatedSegments[0] = { ...updatedSegments[0], endTime: data.len };
            setValue('timeSegments', updatedSegments);
          }
        }
      } catch {
        // Silent error handling
      } finally {
        setIsFetchingDuration(false);
      }
    };
    
    fetchDuration();
  }, [urls, hasMultipleSources, getValues, setValue]);

  /**
   * Handle form submission and project creation
   */
  const onStart = () => {
    if (isStartDisabled) return;
  
    const formData = new FormData();
    const currentValues = getValues();
  
    // Add files
    currentValues.files.forEach(file => {
      formData.append('source_files[]', file);
    });
  
    // Add URLs
    currentValues.urls.forEach(url => {
      formData.append('source_urls[]', url.trim());
    });
  
    // Remaining fields
    currentValues.platforms.forEach(p => formData.append('platforms[]', p));
    formData.append('original_lang', currentValues.srcLang);
    if (currentValues.sourceName) formData.append('source', currentValues.sourceName);
    if (currentValues.geoLocation) formData.append('location', currentValues.geoLocation);
    formData.append('date', currentValues.projectDate);
    formData.append('title', currentValues.title);
  
    // Time segments (always send as array)
    currentValues.timeSegments.forEach((segment, index) => {
      formData.append(`time_segments[${index}][id]`, segment.id);
      formData.append(`time_segments[${index}][start_time]`, segment.startTime);
      formData.append(`time_segments[${index}][end_time]`, segment.endTime);
    });
  
    // Boolean flags
    formData.append('skip_cutting', (hasMultipleSources || currentValues.skipCutting) ? '1' : '0');
    formData.append('skip_transcription', currentValues.skipTranscription ? '1' : '0');
    formData.append('direct_montage', currentValues.directMontage ? '1' : '0');
    formData.append('auto_create_metadata', currentValues.autoCreateMetadata ? '1' : '0');
    formData.append('is_test', currentValues.isTest ? '1' : '0');
    
    // Send
    router.post('/videos/store', formData, { 
      preserveScroll: true,
      forceFormData: true
    });
  };
  
  /**
   * Update files
   */
  const setFiles = (newFiles: File[]) => {
    setValue('files', newFiles);
    
    // Get duration from first file if single source
    if (newFiles.length === 1 && urls.length === 0) {
      getFileDuration(newFiles[0]);
    }
  };
  
  /**
   * Update URLs
   */
  const setUrls = (newUrls: string[]) => {
    setValue('urls', newUrls);
  };
  
  /**
   * Update time for a specific segment
   */
  const setSegmentTime = (segmentId: string, value: string, type: 'startTime' | 'endTime') => {
    const updatedSegments = timeSegments.map(segment =>
      segment.id === segmentId ? { ...segment, [type]: value } : segment
    );
    setValue('timeSegments', updatedSegments);
    setValue('skipCutting', false); // Disable skip cutting when time segments are modified
  };
  
  /**
   * Helper functions for updating segment times
   */
  const setSegmentStartTime = (segmentId: string, value: string) => 
    setSegmentTime(segmentId, value, 'startTime');
  
  const setSegmentEndTime = (segmentId: string, value: string) => 
    setSegmentTime(segmentId, value, 'endTime');
  
  /**
   * Add a new time segment to the form
   */
  const addTimeSegment = () => {
    setValue('timeSegments', [
      ...timeSegments,
      {
        id: crypto.randomUUID ? crypto.randomUUID() : `segment-${Date.now()}`,
        startTime: '00:00:00',
        endTime: '01:00:00'
      }
    ]);
    setValue('skipCutting', false); // Disable skip cutting when time segments are added
  };

  /**
   * Remove a time segment from the form
   */
  const removeTimeSegment = (segmentId: string) => {
    if (timeSegments.length <= 1) return;
    setValue('timeSegments', timeSegments.filter(segment => segment.id !== segmentId));
  };
  
  /**
   * Helper functions for updating first segment times
   */
  const setStartTime = (v: string) => {
    if (timeSegments.length > 0) setSegmentStartTime(timeSegments[0].id, v);
  };
  
  const setEndTime = (v: string) => {
    if (timeSegments.length > 0) setSegmentEndTime(timeSegments[0].id, v);
  };
  
  /**
   * Boolean state setters
   */
  const setSkipCutting = (v: boolean) => setValue('skipCutting', v);
  const setSkipTranscription = (v: boolean) => setValue('skipTranscription', v);
  const setDirectMontage = (v: boolean) => setValue('directMontage', v);
  const setAutoCreateMetadata = (v: boolean) => setValue('autoCreateMetadata', v);
  const setIsTest = (v: boolean) => setValue('isTest', v);
  const setPlatforms = (v: string[]) => setValue('platforms', v);
  const setSrcLang = (v: string) => setValue('srcLang', v);
  const setSourceName = (v: string) => setValue('sourceName', v);
  const setGeoLocation = (v: string) => setValue('geoLocation', v);
  const setProjectDate = (v: string) => setValue('projectDate', v);
  const setTitle = (v: string) => setValue('title', v);
  // Return all state and utility functions
  return {
    // Basic states from useForm
    control,
    errors,
    
    // Watched values
    files,
    urls,
    platforms: watch('platforms'),
    srcLang,
    sourceName: watch('sourceName'),
    geoLocation: watch('geoLocation'),
    projectDate,
    timeSegments,
    skipCutting,
    skipTranscription: watch('skipTranscription'),
    directMontage: watch('directMontage'),
    autoCreateMetadata: watch('autoCreateMetadata'),
    title: watch('title'),
    isTest,
    // Additional values for UI
    startTime: timeSegments[0]?.startTime || '00:00:00',
    endTime: timeSegments[0]?.endTime || '01:00:00',
    totalSources,
    totalProjects,
    
    // State setters
    setFiles,
    setUrls,
    setPlatforms,
    setSrcLang,
    setSourceName,
    setGeoLocation,
    setProjectDate,
    setStartTime,
    setEndTime,
    setSegmentStartTime,
    setSegmentEndTime,
    addTimeSegment,
    removeTimeSegment,
    setSkipCutting,
    setSkipTranscription,
    setDirectMontage,
    setAutoCreateMetadata,
    setTitle,
    setIsTest,
    // Computed values
    isFetchingDuration,
    endAfterStartError,
    isStartDisabled,
    hasMultipleSources,
    hideTimeSegments,
    
    // Actions
    onStart
  };
}