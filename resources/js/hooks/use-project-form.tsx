import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useFormValidation, validationRules, ValidationRule } from './use-form-validation';
import { useVideoDuration } from './use-video-duration';

interface Customer {
  id: number;
  display_name: string;
}

// Define the project form data structure
export interface ProjectFormData {
  videoUrl: string;
  startTime: string;
  endTime: string;
  customerId: string;
  language: string;
  source: string;
  location: string;
  date: string;
  need_cut: number;
  need_analyze: number;
  need_translate: number;
  need_metadata: number;
}

// Define the errors structure for form validation
export interface ProjectFormErrors {
  videoUrl?: string;
  startTime?: string;
  endTime?: string;
  customerId?: string;
  language?: string;
  source?: string;
  location?: string;
  date?: string;
}

// Type for project form hook result
export interface ProjectFormHookResult {
  formData: ProjectFormData;
  errors: ProjectFormErrors;
  isLoading: boolean;
  durationError: string | null;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  setFieldValue: (name: keyof ProjectFormData, value: string) => void;
  handleDateChange: (selectedDates: Date[], dateStr: string) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  customers: { value: string; label: string }[];
}

export function useProjectForm(initialCustomers: Customer[] = []): ProjectFormHookResult {
  const { t } = useTranslation();
  const { isLoading, error: durationError, fetchDuration } = useVideoDuration();
  
  // Define validation schema
  const validationSchema = {
    videoUrl: [
      validationRules.required(t('projects.errors.urlRequired') || 'Video URL is required')
    ],
    startTime: [
      validationRules.required(t('projects.errors.startTimeRequired') || 'Start time is required')
    ],
    endTime: [
      validationRules.required(t('projects.errors.endTimeRequired') || 'End time is required')
    ],
    customerId: [
      validationRules.required(t('projects.errors.customerRequired') || 'Media platform is required')
    ],
    language: [
      validationRules.required(t('projects.errors.languageRequired') || 'Original language is required')
    ],
    source: [
      validationRules.required(t('projects.errors.sourceRequired') || 'Source is required')
    ],
    location: [
      validationRules.required(t('projects.errors.locationRequired') || 'Geographic location is required')
    ],
    date: [
      validationRules.required(t('projects.errors.dateRequired') || 'Date is required')
    ]
  };
  
  // Initialize form validation
  const { 
    formData, 
    errors, 
    handleChange, 
    validateForm, 
    setFieldValue
  } = useFormValidation<ProjectFormData>(
    {
      videoUrl: '',
      startTime: '00:00:00',
      endTime: '00:00:00',
      customerId: '',
      language: '',
      source: '',
      location: '',
      date: new Date().toISOString().split('T')[0], // Current date in YYYY-MM-DD format
      need_cut: 1,
      need_analyze: 1,
      need_translate: 1,
      need_metadata: 1
    }, 
    validationSchema
  );
  
  // URL input debouncing
  const [debouncedUrl, setDebouncedUrl] = useState<string>('');
  
  useEffect(() => {
    const handler = setTimeout(() => {
      if (formData.videoUrl && formData.videoUrl !== debouncedUrl) {
        setDebouncedUrl(formData.videoUrl);
      }
    }, 800);
    
    return () => {
      clearTimeout(handler);
    };
  }, [formData.videoUrl]);
  
  // Fetch duration when URL changes
  useEffect(() => {
    const fetchVideoDuration = async () => {
      if (debouncedUrl) {
        const duration = await fetchDuration(debouncedUrl);
        if (duration) {
          setFieldValue('endTime', duration);
        }
      }
    };
    
    fetchVideoDuration();
  }, [debouncedUrl, fetchDuration]);
  
  // Handle date selection
  const handleDateChange = (selectedDates: Date[], dateStr: string) => {
    // Use the formatted date string provided by flatpickr
    setFieldValue('date', dateStr);
  };

  // Handle form submission and validation
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validate all fields
    if (!validateForm()) {
      return;
    }
    
    // Submit form data to the server
    router.post('/projects', formData as unknown as Record<string, any>);
  };
  
  // Get customers for dropdown
  const customers = initialCustomers.map((customer) => ({
    value: customer.id.toString(),
    label: customer.display_name
  }));

  return {
    formData,
    errors,
    isLoading,
    durationError,
    handleChange,
    setFieldValue,
    handleDateChange,
    handleSubmit,
    customers
  };
}