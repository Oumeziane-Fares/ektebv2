import { FC, useState } from "react";
import { EyeIcon, EyeCloseIcon } from "../../../icons";
import { useTranslation } from 'react-i18next';
import Input from "./InputField";

interface PasswordInputProps {
  id?: string;
  name?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  disabled?: boolean;
  error?: boolean;
  hint?: string;
  required?: boolean;
}

const PasswordInput: FC<PasswordInputProps> = ({
  id,
  name,
  placeholder,
  value,
  onChange,
  className = "",
  disabled = false,
  error = false,
  hint,
  required = false,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  // Import i18n to check language direction
  const { i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  return (
    <div className="form-input-wrapper">
      <div className="relative">
        <Input
          type={showPassword ? "text" : "password"}
          id={id}
          name={name}
          placeholder={placeholder || "Enter your password"}
          value={value}
          onChange={onChange}
          className={`${className}`}
          disabled={disabled}
          error={error}
          hint={""} // Remove hint from Input component
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className={`absolute z-30 -translate-y-1/2 cursor-pointer ${isRTL ? 'left-4' : 'right-4'} top-[55%]`}
          tabIndex={-1}
        >
          {showPassword ? (
            <span className={isRTL ? "transform scale-x-[-1] inline-block" : ""}>
              <EyeIcon className="text-gray-500 dark:text-gray-400 size-5" />
            </span>
          ) : (
            <span className={isRTL ? "transform scale-x-[-1] inline-block" : ""}>
              <EyeCloseIcon className="text-gray-500 dark:text-gray-400 size-5" />
            </span>
          )}
        </button>
      </div>
      {hint && (
        <p className={`mt-1.5 text-xs ${error ? "text-error-500" : "text-gray-500"}`}>
          {hint}
        </p>
      )}
    </div>
  );
};

export default PasswordInput;