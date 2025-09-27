import { useState, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useFormValidation, validationRules } from './use-form-validation';

// User type definition
export interface User {
  id: number;
  name: string;
  email: string;
  display_name: string;
  user_language: string;
  theme: number;
  is_customer: number;
  language?: string | null;
  created_at: string;
  logo_url?: string;
}

// Type for pagination data
export interface PaginationData {
  current_page: number;
  total_pages: number;
}

// Type for users list page props
export interface UsersListHook {
  users: User[];
  pagination: PaginationData;
  notification: {
    type: 'success' | 'error';
    message: string;
    isVisible: boolean;
  };
  setNotification: (notification: { type: 'success' | 'error'; message: string; isVisible: boolean; }) => void;
  handlePageChange: (page: number) => void;
  handleRowClick: (userId: number) => void;
}

// Define the user form data structure
export interface UserFormData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  display_name: string;
  user_language: string;
  theme: number;
  is_customer: number;
  language: string;
  logo: File | null;
}

// Define the errors structure for form validation
export interface UserFormErrors {
  name?: string;
  email?: string;
  password?: string;
  password_confirmation?: string;
  display_name?: string;
  user_language?: string;
  theme?: string;
  is_customer?: string;
  language?: string;
  logo?: string;
}

// Type for user form hook
export interface UserFormHook {
  formData: UserFormData;
  errors: UserFormErrors;
  logoFile: File | null;
  currentLogoUrl: string | undefined;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  setFieldValue: (name: keyof UserFormData, value: string | number | File | null) => void;
  handleLogoChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent) => void;
  // Edit user specific
  showDeleteModal: boolean;
  setShowDeleteModal: (show: boolean) => void;
  isDeleting: boolean;
  handleDeleteUser: () => void;
  handleConfirmDelete: () => void;
}

// Hook for users listing page
export function useUsersList(initialUsers: User[] = [], initialPagination: PaginationData = { current_page: 1, total_pages: 1 }, message?: { type: 'success' | 'error'; text?: string; key?: string; }): UsersListHook {
  const { t } = useTranslation();
  
  // State for notifications
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
    isVisible: boolean;
  }>({
    type: message?.type || 'success',
    message: message?.key || message?.text || '',
    isVisible: !!message
  });
  
  const handlePageChange = (page: number) => {
    router.get('/users', { page }, {
      preserveState: true,
      preserveScroll: true,
    });
  };

  const handleRowClick = (userId: number) => {
    router.visit(`/users/${userId}/edit`);
  };
  
  return {
    users: initialUsers,
    pagination: initialPagination,
    notification,
    setNotification,
    handlePageChange,
    handleRowClick
  };
}

// Base hook for user form (create/edit)
export function useUserForm(initialUser?: User | null): UserFormHook {
  const { t } = useTranslation();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [currentLogoUrl, setCurrentLogoUrl] = useState<string | undefined>(initialUser?.logo_url);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Define validation schema
  const validationSchema = {
    name: [
      validationRules.required(t('users.errors.nameRequired'))
    ],
    email: [
      validationRules.required(t('users.errors.emailRequired')),
      validationRules.email(t('users.errors.emailInvalid'))
    ],
    password: [
      ...(initialUser ? [] : [validationRules.required(t('users.errors.passwordRequired'))]),
      validationRules.minLength(8, t('users.errors.passwordLength'))
    ],
    password_confirmation: [
      validationRules.match('password', t('users.errors.passwordMismatch'))
    ],
    display_name: [
      validationRules.required(t('users.errors.displayNameRequired'))
    ],
    language: [
      validationRules.required(t('users.errors.languageRequired'))
    ],
    logo: [
      {
        validate: (value: any, formData?: UserFormData) => {
          // Skip validation if not a customer or no file is selected
          if (!formData?.is_customer || !value || !(value instanceof File)) {
            return true;
          }
          
          // Check file size (2MB)
          const maxSize = 2 * 1024 * 1024; // 2MB
          if (value.size > maxSize) {
            return false;
          }
          
          // Check file type
          const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
          return allowedTypes.includes(value.type);
        },
        message: t('users.errors.invalidImage')
      }
    ]
  };
  
  // Initialize form validation
  const { 
    formData, 
    errors, 
    handleChange, 
    validateForm, 
    setFieldValue,
    validateField,
    resetForm,
    setServerErrors 
  } = useFormValidation<UserFormData>(
    {
      name: initialUser?.name || '',
      email: initialUser?.email || '',
      password: '',
      password_confirmation: '',
      display_name: initialUser?.display_name || '',
      user_language: initialUser?.user_language || 'ar',
      theme: initialUser?.theme ?? 1,
      is_customer: initialUser?.is_customer ?? 0,
      language: initialUser?.language || '',
      logo: null
    }, 
    validationSchema
  );
  
  // Initialize form data with user data when editing - handle null values
  // Using useRef to track if we've initialized the form to prevent infinite loops
  const initializedUserId = useRef<number | null>(null);
  
  useEffect(() => {
    if (initialUser && initialUser.id && initializedUserId.current !== initialUser.id) {
      const initialFormData = {
        name: initialUser.name || '',
        email: initialUser.email || '',
        password: '',
        password_confirmation: '',
        display_name: initialUser.display_name || '',
        user_language: initialUser.user_language || 'ar',
        theme: initialUser.theme ?? 1,
        is_customer: initialUser.is_customer ?? 0,
        language: initialUser.language || '',
        logo: null
      };
      
      resetForm(initialFormData);
      initializedUserId.current = initialUser.id;
    }
  }, [initialUser?.id, resetForm]);
  
  // Handle logo file change
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLogoFile(file);
      
      // Update form value directly
      setFieldValue('logo', file);
      
      // Validate the file and show errors inline
      validateField('logo', file);
    } else {
      setLogoFile(null);
      setFieldValue('logo', null);
    }
  };

  // Handle form submission for create user
  const handleCreateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validate all fields
    if (!validateForm()) {
      return;
    }
    
    // Create FormData object for file upload
    const form = new FormData();
    
    // Add all form fields to FormData
    Object.entries(formData).forEach(([key, value]) => {
      form.append(key, String(value));
    });
    
    // Add logo file if it exists and user is customer
    if (formData.is_customer === 1 && logoFile) {
      form.append('logo', logoFile);
    }
    
    // Submit form data to the server
    router.post('/users', form, {
      forceFormData: true,
      onError: (errors) => {
        setServerErrors(errors);
      }
    });
  };
  
  // Handle form submission for edit user
  const handleUpdateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!initialUser) return;
    
    // Validate all fields
    if (!validateForm()) {
      return;
    }
    
    // Create FormData for form submission with possible file upload
    const form = new FormData();
    
    // Add all form fields to FormData
    Object.entries(formData).forEach(([key, value]) => {
      // Skip empty password fields
      if ((key === 'password' || key === 'password_confirmation') && !value) {
        return;
      }
      form.append(key, String(value));
    });
    
    // Add logo file if it exists and user is customer
    if (formData.is_customer === 1 && logoFile) {
      form.append('logo', logoFile);
    }
    
    // Submit form data to the server with _method to handle file uploads
    form.append('_method', 'PUT'); // Laravel will recognize this as a PUT request
    router.post(`/users/${initialUser.id}`, form, {
      forceFormData: true,
      onError: (errors) => {
        setServerErrors(errors);
      }
    });
  };
  
  // Handle delete user
  const handleDeleteUser = () => {
    setShowDeleteModal(true);
  };

  // Handle confirm delete
  const handleConfirmDelete = () => {
    if (!initialUser) return;
    
    setIsDeleting(true);
    router.delete(`/users/${initialUser.id}`, {
      onSuccess: () => {
        setShowDeleteModal(false);
        setIsDeleting(false);
      },
      onError: () => {
        setIsDeleting(false);
      }
    });
  };
  
  // Choose the right submit handler based on whether we're creating or editing
  const handleSubmit = (e: React.FormEvent) => {
    if (initialUser) {
      handleUpdateSubmit(e as React.FormEvent<HTMLFormElement>);
    } else {
      handleCreateSubmit(e as React.FormEvent<HTMLFormElement>);
    }
  };
  
  // Return all required props (both for create and edit)
  return {
    formData,
    errors,
    logoFile,
    currentLogoUrl,
    handleChange,
    setFieldValue,
    handleLogoChange,
    handleSubmit,
    showDeleteModal,
    setShowDeleteModal,
    isDeleting,
    handleDeleteUser,
    handleConfirmDelete
  };
}