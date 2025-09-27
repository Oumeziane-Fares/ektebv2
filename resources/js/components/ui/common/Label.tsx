import React from 'react';

/**
 * Reusable label component with consistent styling across the app.
 * Use it by passing only the label contents; classes are pre-configured.
 */
export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  children: React.ReactNode;
}

const baseClasses = 'block font-medium text-sm mb-2 text-gray-700 dark:text-gray-300';

export default function Label({ children, className = '', ...props }: LabelProps) {
  return (
    <label className={`${baseClasses} ${className}`} {...props}>
      {children}
    </label>
  );
}


