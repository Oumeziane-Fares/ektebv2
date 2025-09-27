import React from 'react';
import { usePage } from "@inertiajs/react";
import { SharedProps } from "@/types";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectInputProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  className?: string;
  placeholder?: string;
  id?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
}

export default function SelectInput({
  value,
  onChange,
  options,
  className = '',
  placeholder,
  id,
  name,
  required = false,
  disabled = false
}: SelectInputProps) {
  // Get user language for RTL detection
  const { props } = usePage<SharedProps>();
  const userLanguage = props?.auth?.user?.language || 'en';
  const isRTL = userLanguage === 'ar';

  return (
    <div className={`relative input-with-toggle ${isRTL ? 'rtl' : 'ltr'}`}>
      <select
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
        className={`field-input h-11 w-full rounded-lg border py-2.5 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500 appearance-none ${disabled ? 'opacity-60 cursor-not-allowed' : ''} ${className}`}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      
      {/* Arrow indicator positioned based on language direction */}
      <div className={`pointer-events-none absolute inset-y-0 ${isRTL ? 'left-0 pl-3' : 'right-0 pr-3'} flex items-center text-gray-500`}>
        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="8" viewBox="0 0 13 8" fill="none">
          <path d="M1.59167 1.39583L6.80001 6.60417L12.0083 1.39583" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
  );
}
