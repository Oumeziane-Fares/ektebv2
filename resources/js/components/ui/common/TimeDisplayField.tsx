import React from 'react';

interface TimeDisplayFieldProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  className?: string;
}
import { PlusIcon, MinusIcon } from '@/components/icons';



const TimeDisplayField: React.FC<TimeDisplayFieldProps> = ({
  value,
  onChange,
  id,
  className = ""
}) => {
  // Convert time string to milliseconds for easier manipulation
  const timeToMilliseconds = (timeStr: string): number => {
    if (!timeStr || timeStr.trim() === '') return 0;
    
    const parts = timeStr.split(':');
    if (parts.length === 3) {
      const hours = parseInt(parts[0]) || 0;
      const minutes = parseInt(parts[1]) || 0;
      const secondsParts = parts[2].split(',');
      const seconds = parseInt(secondsParts[0]) || 0;
      const milliseconds = secondsParts[1] ? parseInt(secondsParts[1].padEnd(3, '0').substring(0, 3)) : 0;
      
      return hours * 3600000 + minutes * 60000 + seconds * 1000 + milliseconds;
    }
    return 0;
  };

  // Convert milliseconds back to time string
  const millisecondsToTime = (totalMs: number): string => {
    const hours = Math.floor(totalMs / 3600000);
    const minutes = Math.floor((totalMs % 3600000) / 60000);
    const seconds = Math.floor((totalMs % 60000) / 1000);
    const milliseconds = totalMs % 1000;
    
    if (milliseconds > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')},${milliseconds.toString().padStart(3, '0')}`;
    } else {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
  };

  const handleIncrement = () => {
    const currentMs = timeToMilliseconds(value);
    const newMs = currentMs + 1000; // Add 1 second (1000ms)
    onChange(millisecondsToTime(newMs));
  };

  const handleDecrement = () => {
    const currentMs = timeToMilliseconds(value);
    const newMs = Math.max(0, currentMs - 1000); // Subtract 1 second (1000ms)
    onChange(millisecondsToTime(newMs));
  };

  const handleDirectEdit = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow direct editing of the time value
    onChange(e.target.value);
  };

  return (
    <div className={`relative group ${className}`}>
      {/* Time Display/Input */}
      <input
        id={id}
        type="text"
        value={value}
        onChange={handleDirectEdit}
        className="w-full border-0 rounded-none m-0 p-2 text-center bg-transparent focus:ring-0 focus:border-0 focus:outline-none text-gray-900 dark:text-white text-sm font-mono"
        placeholder="00:00:00"
      />
      
      {/* Increment Button */}
      <button
        type="button"
        onClick={handleIncrement}
        className="absolute bg-gray-100 left-1 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200  hover:bg-gray-200 text-gray-700 rounded-lg w-7 h-7 flex items-center justify-center text-lg "
      >
        <PlusIcon size={14} />
      </button>
      
      {/* Decrement Button */}
      <button
        type="button"
        onClick={handleDecrement}
        className="absolute bg-gray-100 right-1 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200  hover:bg-gray-200 text-gray-700 rounded-lg w-7 h-7 flex items-center justify-center text-lg "
      >
        <MinusIcon size={14} className="mt-2" />
      </button>
    </div>
  );
};

export default TimeDisplayField;
