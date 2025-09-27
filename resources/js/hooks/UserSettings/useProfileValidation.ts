import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

// this is a hook that validates the profile form
export function useProfileValidation() {
  const { t } = useTranslation();

  // Only validate the name field 
  const validate = useCallback((values: { name: string }) => {
    // define the issues object to store the errors
    const issues: Partial<Record<'name', string>> = {};
    // define the minimum length of the name
    const min = 2;

    // if the name is not provided or is less than 2 characters, add an error to the issues object
    if (!values.name || values.name.trim().length < min) {
      issues.name = t('validation.nameMin', { min }); 
    }

    return issues;
  }, [t]);

  return { validate };
}
