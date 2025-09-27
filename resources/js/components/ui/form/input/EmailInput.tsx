import { FC } from "react";
import { EnvelopeIcon } from "../../../icons";
import Input from "./InputField";

interface EmailInputProps {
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

const EmailInput: FC<EmailInputProps> = ({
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
  return (
    <div className="form-input-wrapper">
      <div className="relative">
        <Input
          type="email"
          id={id}
          name={name}
          placeholder={placeholder || "info@gmail.com"}
          value={value}
          onChange={onChange}
          className={`pl-[62px] ${className}`}
          disabled={disabled}
          error={error}
          hint={""} // Remove hint from Input component
        />
        <span className="absolute left-0 top-1/2 -translate-y-1/2 border-r border-gray-200 px-3.5 py-3 text-gray-500 dark:border-gray-800 dark:text-gray-400">
          <EnvelopeIcon className="size-5" />
        </span>
      </div>
      {hint && (
        <p className={`mt-1.5 text-xs ${error ? "text-error-500" : "text-gray-500"}`}>
          {hint}
        </p>
      )}
    </div>
  );
};

export default EmailInput;