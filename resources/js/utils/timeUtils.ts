/**
 * Utility functions for time manipulation
 */

/**
 * Convert time string in hh:mm:ss format to total seconds
 * @param time - Time string in hh:mm:ss format
 * @returns Total seconds
 */
export function toSeconds(time: string): number {
  const [hh = '0', mm = '0', ss = '0'] = (time || '0:0:0').split(':');
  const h = parseInt(hh, 10) || 0;
  const m = parseInt(mm, 10) || 0;
  const s = parseInt(ss, 10) || 0;
  return h * 3600 + m * 60 + s;
}

/**
 * Convert total seconds to hh:mm:ss format
 * @param seconds - Total seconds
 * @returns Time string in hh:mm:ss format
 */
export function secondsToTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

/**
 * Format time string to ensure it has hh:mm:ss format
 * @param time - Time string (can be in various formats)
 * @returns Formatted time string in hh:mm:ss
 */
export function formatTime(time: string): string {
  const parts = (time || '0:0:0').split(':');
  
  // Ensure we have 3 parts (hours, minutes, seconds)
  while (parts.length < 3) {
    parts.unshift('0');
  }
  
  // Pad each part with leading zeros
  return parts.map(part => part.padStart(2, '0')).join(':');
}

/**
 * Validate if a time string is in correct format
 * @param time - Time string to validate
 * @returns True if valid, false otherwise
 */
export function isValidTimeFormat(time: string): boolean {
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/;
  return timeRegex.test(time);
}

/**
 * Get today's date in YYYY-MM-DD format
 * @returns Today's date string
 */
export function getTodayDate(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calculate duration between two time points
 * @param startTime - Start time in hh:mm:ss format
 * @param endTime - End time in hh:mm:ss format
 * @returns Duration in seconds
 */
export function calculateDuration(startTime: string, endTime: string): number {
  const startSeconds = toSeconds(startTime);
  const endSeconds = toSeconds(endTime);
  return endSeconds - startSeconds;
}

/**
 * Check if end time is after start time
 * @param startTime - Start time in hh:mm:ss format
 * @param endTime - End time in hh:mm:ss format
 * @returns True if end time is after start time
 */
export function isEndAfterStart(startTime: string, endTime: string): boolean {
  return toSeconds(endTime) > toSeconds(startTime);
}
