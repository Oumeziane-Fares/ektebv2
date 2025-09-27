// SimpleTimeField.tsx
import React, { useState, useEffect, useRef } from 'react';
import { PlusIcon, MinusIcon } from '../../icons';
import { useTranslation } from 'react-i18next';

type SimpleTimeFieldProps = {
  value?: string; // format: "hh:mm:ss" or "hh:mm:ss,xxx" or "hh:mm:ss.xxx" (where xxx is milliseconds)
  onChange?: (value: string) => void;
  className?: string;
  disabled?: boolean;
  id?: string;
};

const SimpleTimeField: React.FC<SimpleTimeFieldProps> = ({
  value = '01:00:00,000',
  onChange,
  className = '',
  disabled = false,
  id,
}) => {
  const { t, i18n } = useTranslation();
  const [timeValue, setTimeValue] = useState<string>(value);
  const [error, setError] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);
  const isRTL = i18n.language === 'ar';

  // Initialize from props value
  useEffect(() => {
    if (value) {
      setTimeValue(value);
      validateTimeFormat(value);
    }
  }, [value]);

  const validateTimeFormat = (time: string): boolean => {
    // Check format hh:mm:ss or hh:mm:ss,xxx or hh:mm:ss.xxx
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):([0-5][0-9]):([0-5][0-9])(?:[,\.](\d{1,3}))?$/;
    
    if (!timeRegex.test(time)) {
      setError(t('validation.invalidTimeFormat'));
      return false;
    }
    
    // Valid format
    setError('');
    return true;
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setTimeValue(newValue);
    
    // Call onChange even if invalid to allow free typing
    if (onChange) {
      onChange(newValue);
    }
    
    // Validate but don't block input
    validateTimeFormat(newValue);
  };

  const incrementTime = () => {
    if (disabled) return;

    try {
      // Split the time into hours, minutes, seconds and milliseconds
      let [timeWithoutMs, ms] = timeValue.split(/[,\.]/);
      const [h, m, s] = timeWithoutMs.split(':').map(v => parseInt(v, 10));
      
      // Convert to milliseconds for precision
      let msValue = ms ? parseInt(ms.padEnd(3, '0').substring(0, 3), 10) : 0;
      let totalMs = (isNaN(h) ? 0 : h) * 3600000 + 
                    (isNaN(m) ? 0 : m) * 60000 + 
                    (isNaN(s) ? 0 : s) * 1000 + 
                    msValue + 100; // increment by 100ms
      
      if (totalMs > 23 * 3600000 + 59 * 60000 + 59 * 1000 + 900) {
        totalMs = 0;
      }
      
      const newHours = Math.floor(totalMs / 3600000);
      const newMinutes = Math.floor((totalMs % 3600000) / 60000);
      const newSeconds = Math.floor((totalMs % 60000) / 1000);
      const newMs = totalMs % 1000;

      // Format with milliseconds
      const formattedTime = `${newHours.toString().padStart(2, '0')}:${newMinutes.toString().padStart(2, '0')}:${newSeconds.toString().padStart(2, '0')},${newMs.toString().padStart(3, '0')}`;
      setTimeValue(formattedTime);
      setError('');
      
      if (onChange) {
        onChange(formattedTime);
      }
    } catch (e) {
      // If there's an error parsing, just reset to a valid time
      setTimeValue('00:00:00,000');
      if (onChange) {
        onChange('00:00:00,000');
      }
    }
  };

  const decrementTime = () => {
    if (disabled) return;

    try {
      // Split the time into hours, minutes, seconds and milliseconds
      let [timeWithoutMs, ms] = timeValue.split(/[,\.]/);
      const [h, m, s] = timeWithoutMs.split(':').map(v => parseInt(v, 10));
      
      // Convert to milliseconds for precision
      let msValue = ms ? parseInt(ms.padEnd(3, '0').substring(0, 3), 10) : 0;
      let totalMs = (isNaN(h) ? 0 : h) * 3600000 + 
                   (isNaN(m) ? 0 : m) * 60000 + 
                   (isNaN(s) ? 0 : s) * 1000 + 
                   msValue - 100; // decrement by 100ms
      
      if (totalMs < 0) {
        totalMs = 23 * 3600000 + 59 * 60000 + 59 * 1000 + 900;
      }
      
      const newHours = Math.floor(totalMs / 3600000);
      const newMinutes = Math.floor((totalMs % 3600000) / 60000);
      const newSeconds = Math.floor((totalMs % 60000) / 1000);
      const newMs = totalMs % 1000;

      // Format with milliseconds
      const formattedTime = `${newHours.toString().padStart(2, '0')}:${newMinutes.toString().padStart(2, '0')}:${newSeconds.toString().padStart(2, '0')},${newMs.toString().padStart(3, '0')}`;
      setTimeValue(formattedTime);
      setError('');
      
      if (onChange) {
        onChange(formattedTime);
      }
    } catch (e) {
      // If there's an error parsing, just reset to a valid time
      setTimeValue('00:00:00,000');
      if (onChange) {
        onChange('00:00:00,000');
      }
    }
  };

  return (
    <div>
      <div 
        id={id}
        className={`grid grid-cols-12 rounded-lg border border-gray-300 dark:border-gray-700 overflow-hidden ${className} ${error ? 'border-red-500' : ''}`}
      >
        <button
          type="button"
          onClick={decrementTime}
          disabled={disabled}
          className="col-span-2 flex items-center justify-center h-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <MinusIcon className="text-gray-700 dark:text-gray-300 mt-1.5" size={12} />
        </button>
        
        <input
          ref={inputRef}
          type="text"
          value={timeValue}
          onChange={handleTimeChange}
          disabled={disabled}
          className="col-span-8 px-4 py-2 text-center font-mono text-lg bg-transparent focus:outline-none border-none"
          placeholder="hh:mm:ss,xxx"
        />
        
        <button
          type="button"
          onClick={incrementTime}
          disabled={disabled}
          className="col-span-2 flex items-center justify-center h-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <PlusIcon className="text-gray-700 dark:text-gray-300" size={12} />
        </button>
      </div>
      {error && <div dir={isRTL ? 'rtl' : 'ltr'} className={`mt-1.5 text-xs text-error-500 ${isRTL ? 'text-right' : 'text-left'}`}>{error}</div>}
    </div>
  );
};

export default SimpleTimeField;
