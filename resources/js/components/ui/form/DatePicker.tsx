import { useEffect, useRef } from "react";
import flatpickr from "flatpickr";
import "flatpickr/dist/flatpickr.css";
import Label from "./Label";
import { CalendarIcon } from "../../icons";
import type { DateOption } from "flatpickr/dist/types/options";
import type { Instance } from "flatpickr/dist/types/instance";

type DatePickerProps = {
  id: string;
  name: string;
  mode?: "single" | "multiple" | "range" | "time";
  onChange?: (selectedDates: Date[], dateStr: string, instance: Instance) => void;
  defaultDate?: DateOption;
  label?: string;
  placeholder?: string;
  className?: string;
  value?: string;
  error?: boolean;
  hint?: string;
};

export default function DatePicker({
  id,
  name,
  mode = "single",
  onChange,
  label,
  defaultDate,
  placeholder = "Select a date",
  className = "",
  value,
  error,
  hint,
}: DatePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (!inputRef.current) return;
    
    const flatPickr = flatpickr(inputRef.current, {
      mode: mode,
      static: true,
      monthSelectorType: "static",
      dateFormat: "Y-m-d",
      defaultDate: value || defaultDate,
      onChange,
    });

    // Update flatpickr when value changes
    if (value) {
      flatPickr.setDate(value, false);
    }

    return () => {
      flatPickr.destroy();
    };
  }, [mode, onChange, defaultDate, value]);

  return (
    <div className="form-date-picker">
      {label && <Label htmlFor={id}>{label}</Label>}

      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          name={name}
          defaultValue={value || ''}
          placeholder={placeholder}
          readOnly
          className={`h-11 w-full rounded-lg border appearance-none px-4 py-2.5 pr-6 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:focus:border-brand-800 ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''} ${className}`}
          dir="rtl"
        />
        {hint && error && (
          <p className="mt-1 text-sm text-red-500">{hint}</p>
        )}

        <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none left-3 top-1/2 dark:text-gray-400">
          <CalendarIcon className="size-5" />
        </span>
      </div>
    </div>
  );
}