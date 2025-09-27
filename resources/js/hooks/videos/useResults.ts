import { useState, useEffect, ChangeEvent, RefObject } from 'react';
import { router } from '@inertiajs/react';

// ======================================================
// Type Definitions and Interfaces
// ======================================================

/**
 * Interface for speaker data
 */
export interface SpeakerData {
  name: string;
  position: string;
  time: string;
}

/**
 * Interface for video form data
 */
export interface VideoFormData {
  main_title: string;
  title: string;
  description: string;
  source: string;
  location: string;
  date: string;
  date_formated: string;
  speakers: Record<string, string | SpeakerData>;
}

/**
 * Interface for subtitle data
 */
export interface SubtitleData {
  id: number;
  startTime: string;
  endTime: string;
  text: string;
}

/**
 * Interface for video data
 */
export interface VideoData {
  id: number;
  meta: {
    main_title: string;
    title: string;
    final_video?: string;
    description?: string;
    covers?: {
      selected?: string;
      [key: string]: string | undefined;
    };
    [key: string]: any;
  };
  source: string;
  location: string;
  cutted_url?: string;
  date: string;
  srt_original_parsed?: SubtitleData[];
  srt_translated_parsed?: SubtitleData[];
  [key: string]: any;
}

/**
 * Custom hook for managing video result page functionality
 * 
 * @param videoData - Video data from the server
 * @returns Object containing state and functions for managing video results
 */
export const useResults = (videoData?: VideoData) => {
  // ======================================================
  // State Management
  // ======================================================
  
  // Modals state
  const [isReplaceFileModalOpen, setIsReplaceFileModalOpen] = useState(false);
  const [isAddCoverModalOpen, setIsAddCoverModalOpen] = useState(false);
  
  // Selected cover state
  const [selectedCover, setSelectedCover] = useState<string>('');
  
  // Video playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  
  // Add event listener to detect when the video is paused or ended
  useEffect(() => {
    const video = document.querySelector('video');
    
    const handlePause = () => {
      setIsPlaying(false);
    };
    
    if (video) {
      video.addEventListener('pause', handlePause);
      video.addEventListener('ended', handlePause);
    }
    
    return () => {
      if (video) {
        video.removeEventListener('pause', handlePause);
        video.removeEventListener('ended', handlePause);
      }
    };
  }, []);

  // Form state management
  const [formData, setFormData] = useState<VideoFormData>({
    main_title: videoData?.meta?.main_title || '',
    title: videoData?.meta?.title || '',
    description: videoData?.meta?.description || '',
    source: videoData?.source || '',
    location: videoData?.location || '',
    date: videoData?.date || '',
    date_formated: videoData?.meta?.date_formated || '',
    speakers: videoData?.meta?.speakers || {} // Ensure speakers is initialized
  });
  
  // Debug log to check initial speakers data
  useEffect(() => {
    console.log('Initial speakers data:', videoData?.meta?.speakers);
    console.log('Initial formData.speakers:', formData.speakers);
  }, []);

  // Subtitles state management
  const [originalSubtitles, setOriginalSubtitles] = useState<SubtitleData[]>(
    videoData?.srt_original_parsed || []
  );
  const [translatedSubtitles, setTranslatedSubtitles] = useState<SubtitleData[]>(
    videoData?.srt_translated_parsed || []
  );
  
  // ======================================================
  // Effects
  // ======================================================
  
  /**
   * Initialize selectedCover with the current selected cover when video data changes
   */
  useEffect(() => {
    if (videoData?.meta?.covers?.selected) {
      // Find the key of the selected cover
      const covers = videoData.meta.covers || {};
      const selectedKey = Object.entries(covers).find(
        ([key, value]) => value === covers.selected
      )?.[0] || '';
      
      if (selectedKey !== 'selected') {
        setSelectedCover(selectedKey);
      }
    }
  }, [videoData?.meta?.covers]);

  /**
   * Handle input changes in the form
   * 
   * @param e - The input change event
   */
  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  /**
   * Handle speaker field changes
   * 
   * @param speakerId - The speaker's ID number (1-6)
   * @param field - The field to update (name, position, time)
   * @param value - The new value
   */
  const handleSpeakerChange = (speakerId: number, field: keyof SpeakerData, value: string) => {
    setFormData(prev => {
      const speakers = { ...prev.speakers } as Record<string, string>;
      const speakerKey = `name${speakerId}`;
      
      // If updating the name field, use a special key format for compatibility
      if (field === 'name') {
        speakers[`name${speakerId}`] = value;
      } else if (field === 'position') {
        speakers[`position${speakerId}`] = value;
      } else if (field === 'time') {
        speakers[`speaker_time${speakerId}`] = value;
      }
      
      return { ...prev, speakers };
    });
  };

  /**
   * Add a new speaker at the bottom of the list
   */
  const addSpeaker = () => {
    // Find the next available slot (1-6)
    for (let i = 1; i <= 6; i++) {
      const nameKey = `name${i}`;
      // Check if this slot is empty or undefined
      if (!formData.speakers || !formData.speakers[nameKey]) {
        console.log(`Adding speaker at index ${i}`);
        
        // Create a new speaker directly
        setFormData(prev => {
          const updatedSpeakers = { ...(prev.speakers || {}) };
          // Set initial values for all required fields
          updatedSpeakers[`name${i}`] = ' '; // Using space instead of empty string to ensure it's visible
          updatedSpeakers[`position${i}`] = '';
          updatedSpeakers[`speaker_time${i}`] = '00:01:00';
          
          console.log('Updated speakers:', updatedSpeakers);
          return { ...prev, speakers: updatedSpeakers };
        });
        
        return i; // Return the index of the new speaker
      }
    }
    
    return null; // All slots are filled
  };

  /**
   * Remove a speaker
   * 
   * @param speakerId - The speaker's ID number (1-6)
   */
  const removeSpeaker = (speakerId: number) => {
    // Immediately clear the speaker fields
    setFormData(prev => {
      // Create a new copy of speakers to avoid mutation
      const speakers = { ...prev.speakers } as Record<string, string>;
      
      // Delete all related keys for this speaker
      delete speakers[`name${speakerId}`];
      delete speakers[`position${speakerId}`];
      delete speakers[`speaker_time${speakerId}`];
      delete speakers[`speaker${speakerId}`];
      
      return { ...prev, speakers };
    });
  };

  /**
   * Handle date changes from DatePicker
   * 
   * @param selectedDates - The selected dates from the DatePicker
   */
  const handleDateChange = (selectedDates: Date[]) => {
    if (selectedDates.length > 0) {
      const date = selectedDates[0] as unknown as Date;
      const dateStr = date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
      setFormData(prev => ({ ...prev, date: dateStr }));
    }
  };

  /**
   * Update subtitle text
   */
  const updateSubtitleText = (subtitleId: number, text: string, isOriginal: boolean) => {
    if (isOriginal) {
      setOriginalSubtitles(prev => prev.map(sub => 
        sub.id === subtitleId ? { ...sub, text } : sub
      ));
    } else {
      setTranslatedSubtitles(prev => prev.map(sub => 
        sub.id === subtitleId ? { ...sub, text } : sub
      ));
    }
  };

  /**
   * Update subtitle time
   */
  const updateSubtitleTime = (subtitleId: number, timeType: 'startTime' | 'endTime', value: string, isOriginal: boolean) => {
    if (isOriginal) {
      setOriginalSubtitles(prev => prev.map(sub => 
        sub.id === subtitleId ? { ...sub, [timeType]: value } : sub
      ));
    } else {
      setTranslatedSubtitles(prev => prev.map(sub => 
        sub.id === subtitleId ? { ...sub, [timeType]: value } : sub
      ));
    }
  };

  // ======================================================
  // Cover Image Management
  // ======================================================
  
  /**
   * Function to handle adding a new cover image
   * @param file The file to upload as cover image
   */
  const handleAddCover = (file: File) => {
    if (!videoData) return;
    
    // Create form data
    const formData = new FormData();
    formData.append('cover_image', file);
    
    // Submit the form using Inertia router to use the same page layout
    router.post(route('videos.add-cover', videoData.id), formData, {
      onSuccess: () => {
        // Close modal
        setIsAddCoverModalOpen(false);
      },
      onError: (errors) => {
        console.error(errors);
        // Handle errors
      }
    });
  };

  /**
   * Function to delete a cover image
   * @param coverKey The key of the cover to delete
   */
  const deleteCover = (coverKey: string) => {
    if (!videoData) return;
    
    // Submit the form using Inertia router
    router.post(route('videos.delete-cover', videoData.id), { coverKey }, {
      onSuccess: () => {
        // Handle success
        console.log('Cover deleted successfully');
      },
      onError: (errors) => {
        console.error(errors);
      }
    });
  };








  




  
  /**
   * Function to handle subtitle file replacement
   * @param fileType The type of subtitle file ('original' or 'translated')
   * @param file The file to upload
   */
  const handleFileReplacement = (fileType: 'original' | 'translated', file: File) => {
    if (!videoData) return;
    
    // Create form data
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileType', fileType);
    
    // Submit the form using Inertia router to use the same page layout
    router.post(route('videos.replace-subtitle', videoData.id), formData);
  };

  // ======================================================
  // Form Submission
  // ======================================================
  
  /**
   * Handle form submission - collects all data and sends it to the server
   * 
   * @param e - The form submit event
   * @param videoId - The ID of the video being updated
   */
  const handleFormSubmit = (e: React.FormEvent, videoId: number) => {
    e.preventDefault();
    
    // Create FormData object from the form element to capture hidden fields like selectedCover
    const submitData = new FormData(e.target as HTMLFormElement);
    
    // Add all form fields to FormData
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        submitData.append(key, value.toString());
      }
    });
    
    // Add subtitles data as JSON strings
    console.log('Sending original subtitles:', originalSubtitles);
    console.log('Sending translated subtitles:', translatedSubtitles);
    submitData.append('original_subtitles', JSON.stringify(originalSubtitles));
    submitData.append('translated_subtitles', JSON.stringify(translatedSubtitles));
    
    // Add speakers data - ensure it's properly formatted
    if (formData.speakers) {
      console.log('Submitting speakers data:', formData.speakers);
      submitData.append('speakers', JSON.stringify(formData.speakers));
    }
        
    // Submit to video update endpoint
    router.post(route('videos.update-video-info', videoId), submitData);
  };

  /**
   * Play a segment of the video from start to end time
   * 
   * @param videoRef - Reference to the video element
   * @param startTime - Start time in format "HH:MM:SS" or "HH:MM:SS,MMM"
   * @param endTime - End time in format "HH:MM:SS" or "HH:MM:SS,MMM"
   * @param errorMsg - Optional error message for playback issues
   */
  const playVideoSegment = (
    videoRef: RefObject<HTMLVideoElement | null>,
    startTime: string, 
    endTime: string, 
    errorMsg?: string
  ) => {
    if (!videoRef.current) {
      console.error("Video element not found");
      return;
    }
    
    // Parse the time format to seconds
    const parseTimeToSeconds = (time: string): number => {
      // Handle both formats: HH:MM:SS or HH:MM:SS,MMM
      const timeParts = time.replace(',', '.').split(':');
      if (timeParts.length !== 3) return 0;
      
      const hours = parseInt(timeParts[0]);
      const minutes = parseInt(timeParts[1]);
      const seconds = parseFloat(timeParts[2]);
      
      return hours * 3600 + minutes * 60 + seconds;
    };
    
    // Get start and end time in seconds
    const startSeconds = parseTimeToSeconds(startTime);
    const endSeconds = parseTimeToSeconds(endTime);
    
    // Set the current time to start point
    videoRef.current.currentTime = startSeconds;

  // change icon to pause
  setIsPlaying(true);
  
  // Play the video
  videoRef.current.play()
    .catch(error => {
      // Handle error if video cannot be played (e.g. autoplay policy)
      console.error("Error playing video:", error);
      // Try again with user interaction
      const playPromise = videoRef.current?.play();
      if (playPromise) {
          playPromise.catch(() => {
            if (errorMsg) alert(errorMsg);
          });
        }
      });
    
    // Add event listener to pause the video at end time
    const checkTime = () => {
      if (videoRef.current && videoRef.current.currentTime >= endSeconds) {
        videoRef.current.pause();
        videoRef.current.removeEventListener('timeupdate', checkTime);
        setIsPlaying(false);
      }
    };
    
    // Remove existing listener if any to avoid duplicates
    videoRef.current.removeEventListener('timeupdate', checkTime);
    videoRef.current.addEventListener('timeupdate', checkTime);
  };
  
  /**
   * Pause the currently playing video
   * 
   * @param videoRef - Reference to the video element
   */
  const pauseVideo = (videoRef: RefObject<HTMLVideoElement | null>) => {
    if (!videoRef.current) {
      console.error("Video element not found");
      return;
    }
    
    // Pause the video
    videoRef.current.pause();
    setIsPlaying(false);
  };

  // ======================================================
  // Return all needed functions and state
  // ======================================================
  return {
    // Form data and handlers
    formData,
    handleInputChange,
    handleDateChange,
    handleFormSubmit,
    
    // Modal state
    isReplaceFileModalOpen, 
    setIsReplaceFileModalOpen,
    isAddCoverModalOpen, 
    setIsAddCoverModalOpen,
    
    // Cover selection and management
    selectedCover,
    setSelectedCover,
    handleAddCover,
    deleteCover,
    
    // File management
    handleFileReplacement,
    
    // Subtitle state and handlers
    originalSubtitles,
    translatedSubtitles,
    setOriginalSubtitles,
    setTranslatedSubtitles,
    updateSubtitleText,
    updateSubtitleTime,
    
    // Speaker management
    handleSpeakerChange,
    addSpeaker,
    removeSpeaker,
    
    // Video playback
    playVideoSegment,
    pauseVideo,
    isPlaying
  };
};

