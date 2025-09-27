import React from 'react';
import Input from '@/components/ui/common/Input';
import { EnvelopeIcon } from '@/components/icons/index';

export interface EmailInputProps {
  id?: string;
  name?: string;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  success?: boolean;
  hint?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

/**
 * Email input with a leading Envelope icon.
 */
export default function EmailInput({
  id,
  name,
  value,
  placeholder,
  disabled,
  error,
  success,
  hint,
  onChange,
}: EmailInputProps) {
  return (
    <div className="relative">
      <Input
        type="email"
        id={id}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        error={error}
        success={success}
        hint={hint}
        className="pl-[62px]"
      />
      <span className="absolute left-0 top-1/2 -translate-y-1/2 border-r border-gray-200 px-3 py-2.5 text-gray-500 dark:border-gray-800 dark:text-gray-400">
        <EnvelopeIcon className="w-5 h-5" />
      </span>
    </div>
  );
}


