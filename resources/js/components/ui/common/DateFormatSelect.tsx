import React from 'react';

export interface DateFormatSelectProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

const FORMATS = [
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'YYYY-MM-DD',
  'DD.MM.YYYY',
  'YYYY/MM/DD',
];

export default function DateFormatSelect({ value, onChange, className = '' }: DateFormatSelectProps) {
  return (
    <div className="relative input-with-toggle ltr">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`field-input h-11 w-full rounded-lg border py-2.5 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 appearance-none ${className}`}
      >
        {FORMATS.map((fmt) => (
          <option key={fmt} value={fmt}>
            {fmt}
          </option>
        ))}
      </select>

    </div>
  );
}


