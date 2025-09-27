// Import React hooks for state and callbacks
import { useState, useCallback, useRef } from 'react';

// Type for a single validation rule
export type ValidationRule<T> = {
  validate: (value: any, formData?: T) => boolean;
  message: string;
};

// Type for the validation schema object
type ValidationSchema<T> = {
  [K in keyof T]?: ValidationRule<T>[];
};

// Type for validation errors object
type ValidationErrors<T> = {
  [K in keyof T]?: string;
};

// Main custom hook for form validation logic
export function useFormValidation<T extends Record<string, any>>(initialValues: T, schema: ValidationSchema<T>) {
  // State for form data
  const [formData, setFormData] = useState<T>(initialValues);
  // State for validation errors
  const [errors, setErrors] = useState<ValidationErrors<T>>({});
  // State for touched fields
  const [touched, setTouched] = useState<Record<keyof T, boolean>>({} as Record<keyof T, boolean>);
  
  // Function to validate a single field
  const validateField = useCallback((name: keyof T, value: any, currentFormData: T = formData) => {
    const fieldRules = schema[name];
    if (!fieldRules) return true;
    
    for (const rule of fieldRules) {
      if (!rule.validate(value, currentFormData)) {
        setErrors(prev => ({
          ...prev,
          [name]: rule.message
        }));
        return false;
      }
    }
    
    // Clear error if validation passes
    setErrors(prev => ({
      ...prev,
      [name]: undefined
    }));
    
    return true;
  }, [schema]);
  
  // Function to validate the entire form
  const validateForm = useCallback(() => {
    let isValid = true;
    const newErrors: ValidationErrors<T> = {};
    
    // Mark all fields as touched during form validation
    const newTouched = {} as Record<keyof T, boolean>;
    
    // Get current form data
    const currentFormData = formData;
    
    Object.keys(schema).forEach((key) => {
      const fieldKey = key as keyof T;
      newTouched[fieldKey] = true;
      
      const fieldRules = schema[fieldKey];
      if (!fieldRules) return;
      
      for (const rule of fieldRules) {
        if (!rule.validate(currentFormData[fieldKey], currentFormData)) {
          newErrors[fieldKey] = rule.message;
          isValid = false;
          break;
        }
      }
    });
    
    setTouched(prev => ({ ...prev, ...newTouched }));
    setErrors(newErrors);
    return isValid;
  }, [schema]);
  
  // Handler for input/select change events
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const fieldKey = name as keyof T;
    
    const newValue = type === 'checkbox' ? (checked ? 1 : 0) : value;
    
    setFormData(prev => {
      const updatedData = {
        ...prev,
        [fieldKey]: newValue
      };
      
      // Mark field as touched
      setTouched(prevTouched => ({
        ...prevTouched,
        [fieldKey]: true
      }));
      
      // Validate field with updated data
      validateField(fieldKey, newValue, updatedData);
      
      return updatedData;
    });
  }, [validateField]);
  
  // Function to set a field value programmatically
  const setFieldValue = useCallback((name: keyof T, value: any) => {
    setFormData(prev => {
      const updatedData = {
        ...prev,
        [name]: value
      };
      
      // Mark field as touched
      setTouched(prevTouched => ({
        ...prevTouched,
        [name]: true
      }));
      
      // Validate field with updated data
      validateField(name, value, updatedData);
      
      return updatedData;
    });
  }, [validateField]);
  
  // Ref to track if this is the first mount for reset logic
  const isInitialMount = useRef(true);
  
  // Function to reset the form to initial or new values
  const resetForm = useCallback((newValues?: T) => {
    const valuesToSet = newValues || initialValues;
    
    // Don't trigger validation on initial reset
    if (isInitialMount.current) {
      isInitialMount.current = false;
      setFormData(valuesToSet);
      setErrors({});
      setTouched({} as Record<keyof T, boolean>);
      return;
    }
    
    // For subsequent resets, use a more controlled approach
    setFormData(valuesToSet);
    setErrors({});
    setTouched({} as Record<keyof T, boolean>);
  }, [initialValues]);
  
  // Function to set server-side validation errors
  const setServerErrors = useCallback((serverErrors: ValidationErrors<T>) => {
    setErrors(serverErrors);
    
    // Mark fields with server errors as touched
    const newTouched = {} as Record<keyof T, boolean>;
    Object.keys(serverErrors).forEach((key) => {
      newTouched[key as keyof T] = true;
    });
    
    setTouched(prev => ({ ...prev, ...newTouched }));
  }, []);
  
  // Return all form state and handlers
  return {
    formData,
    errors,
    touched,
    handleChange,
    validateForm,
    validateField,
    setFieldValue,
    resetForm,
    setServerErrors
  };
}

// Common validation rules for forms
export const validationRules = {
  // Rule for required fields
  required: (message: string) => ({
    validate: (value: any) => {
      if (typeof value === 'string') return value.trim() !== '';
      if (typeof value === 'number') return true;
      return !!value;
    },
    message
  }),
  
  // Rule for email format
  email: (message: string) => ({
    validate: (value: string) => !value || /\S+@\S+\.\S+/.test(value),
    message
  }),
  
  // Rule for minimum string length
  minLength: (length: number, message: string) => ({
    validate: (value: string) => !value || value.length >= length,
    message
  }),
  
  // Rule for matching another field's value
  match: (fieldToMatch: string, message: string) => ({
    validate: (value: any, formData?: any) => !value || !formData || value === formData[fieldToMatch],
    message
  }),
  
  // Rule for custom validation logic
  custom: <T extends Record<string, any>>(validateFn: (value: any, formData?: T) => boolean, message: string) => ({
    validate: validateFn,
    message
  }),

  // Rule for maximum file size (e.g., 2MB)
  maxFileSize: (maxSizeInBytes: number, message: string) => ({
    validate: (file: File) => !file || file.size <= maxSizeInBytes,
    message
  }),

  // Rule for allowed file types
  fileType: (allowedTypes: string[], message: string) => ({
    validate: (file: File) => !file || allowedTypes.includes(file.type),
    message
  })
};