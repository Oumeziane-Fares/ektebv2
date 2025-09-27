import React from 'react';
import * as Icons from '../../icons';

type IconName = keyof typeof Icons;

interface IconButtonProps {
  icon: IconName;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  size?: number;
  ariaLabel?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

const IconButton: React.FC<IconButtonProps> = ({
  icon,
  onClick,
  className = '',
  size = 20,
  ariaLabel,
  type = 'button',
  disabled = false,
}) => {
  const IconComponent = Icons[icon];

  if (!IconComponent) {
    console.error(`Icon "${icon}" not found in icons collection`);
    return null;
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center justify-center p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${className}`}
      aria-label={ariaLabel || `${icon} button`}
      disabled={disabled}
    >
      <IconComponent size={size} className="text-gray-600" />
    </button>
  );
};

export default IconButton;
