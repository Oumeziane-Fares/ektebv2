// SimpleFileInput.tsx
import React, { useId, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { UploadIcon } from '../../icons';
import { t } from 'i18next';

type Props = {
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  buttonLabel?: string;      
  emptyText?: string;       
  id?: string; // add id prop
  name?: string; // add name prop
};

const SimpleFileInput: React.FC<Props> = ({
  onChange,
  className = '',
  accept,
  multiple = false,
  disabled = false,
  buttonLabel,
  emptyText,
  id, // add id
  name, // add name
}) => {
  const { props } = usePage<SharedProps>();
  const userLanguage = props?.auth?.user?.language || 'en';
  const isRTL = userLanguage === 'ar';

  const inputId = useId();
  const ref = useRef<HTMLInputElement | null>(null);
  const [filesText, setFilesText] = useState<string>('');

  const handleOpen = () => ref.current?.click();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const txt =
      files.length === 0
        ? ''
        : multiple
          ? `${files.length} ${t('common.files')}`
          : files[0].name;
    setFilesText(txt);
    onChange?.(e);
  };

  const label = buttonLabel ?? (isRTL ? t('common.chooseFile') : t('common.chooseFile'));
  const empty = emptyText ?? (isRTL ? t('common.noFileSelected') : t('common.noFileSelected'));

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={`w-full ${className}`}>
      <div
        className={`flex items-center rounded-lg border border-gray-300 dark:border-gray-700 overflow-hidden
          ${isRTL ? 'rtl' : 'ltr'}`}
      >
        <button
          type="button"
          onClick={handleOpen}
          disabled={disabled}
          className="px-4 py-3 text-sm text-white flex items-center gap-2
                     bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)]
                     focus:outline-hidden focus:ring-2 focus:ring-brand-300
                     disabled:opacity-50"
        >
          <UploadIcon className="text-white" size={14} />
          {label}
        </button>

        <div className="flex-1 px-3 py-3 text-sm text-gray-700 dark:text-gray-200 truncate">
          {filesText || empty}
        </div>
      </div>

      <input
        id={id || inputId} // use passed id or fallback to generated
        name={name} // pass name if provided
        ref={ref}
        type="file"
        className="sr-only"
        onChange={handleChange}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
      />
    </div>
  );
};

export default SimpleFileInput;
