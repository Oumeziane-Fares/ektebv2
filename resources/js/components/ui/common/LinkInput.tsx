// LinkInput.tsx
import React, { useId, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { PasteIcon } from '../../icons';
import { t } from 'i18next';

type Props = {
  onChange?: (value: string) => void;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  value?: string;
  id?: string;
  name?: string;
};

const LinkInput: React.FC<Props> = ({
  onChange,
  className = '',
  disabled = false,
  placeholder,
  value = '',
  id,
  name,
}) => {
  const { props } = usePage<SharedProps>();
  const userLanguage = props?.auth?.user?.language || 'en';
  const isRTL = userLanguage === 'ar';

  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [inputValue, setInputValue] = useState<string>(value);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (inputRef.current) {
        setInputValue(text);
        onChange?.(text);
      }
    } catch (err) {
      console.error('Failed to paste: ', err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange?.(newValue);
  };

  const pasteLabel = isRTL ? t('common.paste') : t('common.paste');

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={`w-full ${className}`}>
      <div
        className={`flex items-center rounded-lg border border-gray-300 dark:border-gray-700 overflow-hidden
          ${isRTL ? 'rtl' : 'ltr'}`}
      >
        <button
          type="button"
          onClick={handlePaste}
          disabled={disabled}
          className="px-4 py-3 text-sm text-white flex items-center gap-2
                     bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)]
                     focus:outline-hidden focus:ring-2 focus:ring-brand-300
                     disabled:opacity-50"
        >
          <PasteIcon className="text-white" size={14} />
          {pasteLabel}
        </button>

        <div className="flex-1">
          <input
            id={id || inputId}
            name={name}
            ref={inputRef}
            type="url"
            className="w-full h-full px-3 py-3 text-sm text-gray-700 dark:text-gray-200 bg-transparent border-none focus:outline-none focus:ring-0"
            value={inputValue}
            onChange={handleChange}
            disabled={disabled}
            placeholder={placeholder}
          />
        </div>
      </div>
    </div>
  );
};

export default LinkInput;