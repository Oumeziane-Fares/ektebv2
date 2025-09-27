import React from 'react';
import { usePage } from "@inertiajs/react";
import { SharedProps } from "@/types";

export interface LanguageSelectProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

// Top ~30 languages (IETF codes) commonly localized
const LANG_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'العربية' },
  { value: 'zh', label: '中文 (Chinese)' },
  { value: 'es', label: 'Español (Spanish)' },
  { value: 'hi', label: 'हिन्दी (Hindi)' },
  { value: 'fr', label: 'Français (French)' },
  { value: 'ru', label: 'Русский (Russian)' },
  { value: 'pt', label: 'Português (Portuguese)' },
  { value: 'de', label: 'Deutsch (German)' },
  { value: 'ja', label: '日本語 (Japanese)' },
  { value: 'ko', label: '한국어 (Korean)' },
  { value: 'it', label: 'Italiano (Italian)' },
  { value: 'tr', label: 'Türkçe (Turkish)' },
  { value: 'nl', label: 'Nederlands (Dutch)' },
  { value: 'sv', label: 'Svenska (Swedish)' },
  { value: 'pl', label: 'Polski (Polish)' },
  { value: 'uk', label: 'Українська (Ukrainian)' },
  { value: 'id', label: 'Bahasa Indonesia' },
  { value: 'vi', label: 'Tiếng Việt (Vietnamese)' },
  { value: 'th', label: 'ไทย (Thai)' },
  { value: 'fa', label: 'فارسی (Persian)' },
  { value: 'he', label: 'עברית (Hebrew)' },
  { value: 'el', label: 'Ελληνικά (Greek)' },
  { value: 'cs', label: 'Čeština (Czech)' },
  { value: 'ro', label: 'Română (Romanian)' },
  { value: 'hu', label: 'Magyar (Hungarian)' },
  { value: 'da', label: 'Dansk (Danish)' },
  { value: 'fi', label: 'Suomi (Finnish)' },
  { value: 'no', label: 'Norsk (Norwegian)' },
  { value: 'ms', label: 'Bahasa Melayu (Malay)' },
  { value: 'fil', label: 'Filipino' },
];

export default function LanguageSelect({ value, onChange, className = '' }: LanguageSelectProps) {
  // get user language from auth.user.language
  const { props } = usePage<SharedProps>();
  const userLanguage = props?.auth?.user?.language || 'en';
  const isRTL = userLanguage === 'ar';

  return (
    <div className={`relative input-with-toggle ${isRTL ? 'rtl' : 'ltr'}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`field-input h-11 w-full rounded-lg border py-2.5 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 appearance-none  ${className}`}
      >
        {LANG_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      
      {/* Arrow indicator positioned based on language direction */}
      <div className={`pointer-events-none absolute inset-y-0 ${isRTL ? 'left-0 pl-3' : 'right-0 pr-3'} flex items-center`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="8" viewBox="0 0 13 8" fill="none">
              <path d="M1.59167 1.39583L6.80001 6.60417L12.0083 1.39583" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
      </div>
    </div>
  );
}


