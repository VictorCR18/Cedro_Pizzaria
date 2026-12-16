import { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, disabled, children, ...props }, ref) => {
    const baseClasses = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-none font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-gray-950 disabled:cursor-not-allowed disabled:opacity-50';

    const variantClasses = {
      primary: 'bg-cedro-yellow text-cedro-black hover:bg-cedro-yellow-hover active:bg-yellow-500 focus-visible:ring-cedro-yellow',
      secondary: 'bg-cedro-black text-white hover:bg-cedro-black-light active:bg-black focus-visible:ring-cedro-black',
      outline: 'border-2 border-cedro-black text-cedro-black hover:bg-cedro-black hover:text-white active:bg-black focus-visible:ring-cedro-black dark:border-gray-500 dark:text-gray-100 dark:hover:border-gray-100 dark:hover:bg-gray-100 dark:hover:text-gray-900',
      ghost: 'text-cedro-black hover:bg-gray-100 active:bg-gray-200 focus-visible:ring-gray-400 dark:text-gray-100 dark:hover:bg-gray-800 dark:active:bg-gray-700',
      danger: 'bg-cedro-red text-white hover:bg-cedro-red-light active:bg-red-800 focus-visible:ring-cedro-red',
    };

    const sizeClasses = {
      sm: 'px-4 py-2 text-body-sm',
      md: 'px-6 py-3 text-body',
      lg: 'px-8 py-4 text-body-lg',
      icon: 'h-12 w-12 shrink-0 p-0',
    };

    return (
      <button
        ref={ref}
        className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';