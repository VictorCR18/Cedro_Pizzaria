import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'yellow' | 'red' | 'green' | 'gray' | 'blue' | 'purple';
  size?: 'sm' | 'md';
}

const variantClasses = {
  default: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200',
  yellow: 'bg-cedro-yellow-light text-cedro-black dark:bg-yellow-400/15 dark:text-yellow-300',
  red: 'bg-cedro-red-bg text-cedro-red dark:bg-red-950 dark:text-red-300',
  green: 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300',
  gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  purple: 'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-caption',
  md: 'px-3 py-1 text-caption',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', children, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
);

Badge.displayName = 'Badge';