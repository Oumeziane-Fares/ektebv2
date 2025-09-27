import React from 'react';
import { EyeOpenIcon, EyeClosedIcon } from '@/components/icons/index';

export interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function PasswordInput({ value, onChange, className = '', ...props }: PasswordInputProps) {
  const [show, setShow] = React.useState(false);

  return (
    <div className="input-with-toggle relative">
      <input
        {...props}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        className={`field-input h-11 w-full rounded-lg border appearance-none py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:text-white/90 dark:focus:border-brand-800 ${className}`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="toggle-btn absolute top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOpenIcon /> : <EyeClosedIcon />}
      </button>
    </div>
  );
}


