import { HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'image';
  width?: string | number;
  height?: string | number;
}

export function Skeleton({
  className,
  variant = 'text',
  width,
  height,
  ...props
}: SkeletonProps) {
  const variantClasses = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-xl',
    image: 'aspect-[4/3] w-full rounded-xl',
  };

  const style = {
    width: variant === 'image' ? '100%' : width,
    height: variant === 'image' ? 'auto' : height,
  } as React.CSSProperties;

  return (
    <div
      className={cn('skeleton animate-pulse bg-gray-200', variantClasses[variant], className)}
      style={style}
      {...props}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({ lines = 3, className, ...props }: { lines?: number; className?: string } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('space-y-2', className)} {...props}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} variant="text" width={i === lines - 1 ? '60%' : '100%' } />
      ))}
    </div>
  );
}

export function SkeletonCard({ className, ...props }: { className?: string } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('card p-6 space-y-4', className)} {...props}>
      <div className="flex items-center gap-4">
        <Skeleton variant="circular" width={48} height={48} />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" width="40%" />
          <Skeleton variant="text" width="30%" />
        </div>
      </div>
      <SkeletonText lines={2} />
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <Skeleton variant="text" width="80" height={24} />
        <Skeleton variant="rectangular" width={100} height={40} />
      </div>
    </div>
  );
}

export function SkeletonProductGrid({ count = 6, className, ...props }: { count?: number; className?: string } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4', className)} {...props}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonProductCard key={i} />
      ))}
    </div>
  );
}

function SkeletonProductCard() {
  return (
    <article className="card-hover group p-0 overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Skeleton variant="image" />
      </div>
      <div className="p-4 space-y-2">
        <Skeleton variant="text" width="70%" />
        <Skeleton variant="text" width="100%" />
        <Skeleton variant="text" width="100%" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton variant="text" width="60" height={24} />
          <Skeleton variant="rectangular" width={100} height={40} />
        </div>
      </div>
    </article>
  );
}