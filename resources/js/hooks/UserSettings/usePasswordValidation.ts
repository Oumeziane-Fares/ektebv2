import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

export function usePasswordValidation() {
  const { t } = useTranslation();

  // validate the password form
  const validate = useCallback((values: { current_password: string; password: string; password_confirmation: string }) => {
    // define the issues object to store the errors
    const issues: Partial<Record<keyof typeof values, string>> = {};
    // define the minimum length of the current password
    if (!values.current_password || values.current_password.length < 6) {
      issues.current_password = t('validation.current_password');
    }
    // define the minimum length of the new password
    if (!values.password || values.password.length < 8) {
      issues.password = t('validation.password_min', { min: 8 });
    }
    // if the new password and the confirmation password are not the same, add an error to the issues object
    if (values.password !== values.password_confirmation) {
      issues.password_confirmation = t('validation.password_mismatch');
    }
    return issues;
  }, [t]);

  return { validate };
}


