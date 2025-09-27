import { useState, useCallback } from 'react';

interface UseDurationResult {
  isLoading: boolean;
  error: string | null;
  fetchDuration: (url: string) => Promise<string | null>;
}

/**
 * Hook for fetching video duration from a URL
 */
export function useVideoDuration(): UseDurationResult {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Converts a duration string to hh:mm:ss format
   * @param durationString - Duration in format like "3:33"
   */
  const formatDuration = (durationString: string): string => {
    // Check if already in hh:mm:ss format
    if (/^\d{2}:\d{2}:\d{2}$/.test(durationString)) {
      return durationString;
    }

    const parts = durationString.split(':').map(part => parseInt(part, 10));
    let hours = 0, minutes = 0, seconds = 0;

    if (parts.length === 3) {
      [hours, minutes, seconds] = parts;
    } else if (parts.length === 2) {
      [minutes, seconds] = parts;
    } else if (parts.length === 1) {
      [seconds] = parts;
    }

    // Format to hh:mm:ss
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  /**
   * Fetch video duration from our Laravel backend proxy API
   */
  const fetchDuration = useCallback(async (url: string): Promise<string | null> => {
    if (!url) {
      setError('URL is required');
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Use our Laravel backend proxy endpoint with GET request
      const response = await fetch(`/api/video-duration?url=${encodeURIComponent(url)}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `API error: ${response.status}`);
      }

      interface DurationResponse {
        len: string;
        [key: string]: any;
      }
      
      const data = await response.json() as DurationResponse;
      
      if (!data.len) {
        throw new Error('Invalid response format');
      }

      const formattedDuration = formatDuration(data.len);
      return formattedDuration;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch video duration';
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    error,
    fetchDuration
  };
}