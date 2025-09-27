import type React from "react";
import { useState } from "react";
import { CheckBoxInfoIcon } from "@/components/icons";
import { usePage } from "@inertiajs/react";
import { SharedProps } from "@/types";

interface CheckboxProps {
  label?: string;
  checked: boolean;
  className?: string;
  id?: string;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  helpText?: string;
}

const Checkbox: React.FC<CheckboxProps> = ({
  label,
  checked,
  id,
  onChange,
  className = "",
  disabled = false,
  helpText,
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const { props } = usePage<SharedProps>();
  const userLanguage = props?.auth?.user?.language || 'en';
  const isRTL = userLanguage === 'ar';

  return (
    <div className="flex items-center justify-between w-fit gap-1 w-full">
      <label
        className={`flex items-center space-x-3 group cursor-pointer ${
          disabled ? "cursor-not-allowed opacity-60" : ""
        }`}
      >
        <div className="relative w-5 h-6">
          <input
            id={id}
            type="checkbox"
            className={`w-5 h-5 appearance-none cursor-pointer dark:border-gray-700 border border-gray-300 checked:border-transparent rounded-md checked:bg-brand-500 disabled:opacity-60 
            ${className}`}
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            disabled={disabled}
          />
        </div>
        {label && (
          <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
            {label}
          </span>
        )}
      </label>
      
      {helpText && (
        <div 
          className="cursor-help relative hidden md:block" 
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <CheckBoxInfoIcon size={16} className="text-gray-400" />
          {showTooltip && (
            <div className="absolute z-10 p-2 text-xs text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 rounded shadow-lg -left-2 top-full mt-2 w-70">
              {helpText}
              <div className="absolute w-2 h-2 bg-white dark:bg-gray-800 transform rotate-45 left-3 -top-1"></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Checkbox;
