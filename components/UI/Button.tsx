import React, { ButtonHTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) => {
  const baseStyles = "inline-flex items-center justify-center rounded-full transition-all duration-200 font-medium tracking-wide disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary: "bg-ink text-white hover:bg-gray-800 shadow-md hover:shadow-lg",
    secondary: "bg-bg text-ink hover:bg-gray-200",
    outline: "border border-ink text-ink hover:bg-ink hover:text-white",
    danger: "bg-danger text-white hover:bg-red-700"
  };

  const sizes = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-10 py-4 text-base",
  };

  return (
    <button
      className={twMerge(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
};
