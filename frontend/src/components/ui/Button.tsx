import { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, disabled, children, ...props }, ref) => {
    const baseClasses = 'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variantClasses = {
      primary: 'bg-kaleo-yellow text-kaleo-black hover:bg-kaleo-yellow-hover active:scale-[0.98] focus-visible:ring-kaleo-yellow shadow-soft hover:shadow-medium',
      secondary: 'bg-kaleo-black text-white hover:bg-kaleo-black-light active:scale-[0.98] focus-visible:ring-kaleo-black',
      outline: 'border-2 border-kaleo-black text-kaleo-black hover:bg-kaleo-black hover:text-white active:scale-[0.98] focus-visible:ring-kaleo-black',
      ghost: 'text-kaleo-black hover:bg-gray-100 active:scale-[0.98] focus-visible:ring-gray-400',
      danger: 'bg-kaleo-red text-white hover:bg-kaleo-red-light active:scale-[0.98] focus-visible:ring-kaleo-red',
    };

    const sizeClasses = {
      sm: 'px-4 py-2 text-body-sm rounded-lg',
      md: 'px-6 py-3 text-body rounded-xl',
      lg: 'px-8 py-4 text-body-lg rounded-2xl',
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