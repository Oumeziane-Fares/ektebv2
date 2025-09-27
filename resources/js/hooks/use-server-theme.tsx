import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';

export const useServerTheme = () => {
  const theme = usePage<SharedProps>().props.userTheme || 'light';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return theme; 
};
