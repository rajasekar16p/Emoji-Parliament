import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'blue' | 'gray' | 'white';
  className?: string;
  text?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  color = 'blue',
  className = '',
  text
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  };

  const colorClasses = {
    blue: 'border-blue-600',
    gray: 'border-gray-600',
    white: 'border-white'
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div
        className={`
          animate-spin rounded-full border-b-2 border-t-2 border-transparent
          ${sizeClasses[size]} ${colorClasses[color]}
        `}
        role="status"
        aria-label="Loading"
      />
      {text && (
        <p className={`mt-2 text-gray-600 ${textSizeClasses[size]}`}>
          {text}
        </p>
      )}
    </div>
  );
};

// Skeleton loading component for better perceived performance
interface SkeletonProps {
  className?: string;
  width?: string;
  height?: string;
  rounded?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  width = 'w-full',
  height = 'h-4',
  rounded = false
}) => {
  return (
    <div
      className={`
        animate-pulse bg-gray-200
        ${width} ${height}
        ${rounded ? 'rounded-full' : 'rounded'}
        ${className}
      `}
      role="status"
      aria-label="Loading content"
    />
  );
};

// Card skeleton for law cards
export const LawCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-lg border-2 border-gray-200 mobile-card">
      <div className="space-y-3">
        {/* Title skeleton */}
        <Skeleton height="h-4" width="w-3/4" />
        
        {/* Description skeleton */}
        <div className="space-y-2">
          <Skeleton height="h-3" width="w-full" />
          <Skeleton height="h-3" width="w-2/3" />
        </div>
        
        {/* Vote section skeleton */}
        <div className="flex items-center justify-between pt-2">
          <Skeleton width="w-12" height="h-12" rounded />
          <div className="text-right space-y-1">
            <Skeleton width="w-8" height="h-6" />
            <Skeleton width="w-12" height="h-3" />
          </div>
        </div>
        
        {/* Effect section skeleton */}
        <div className="pt-3 border-t border-gray-100">
          <div className="flex justify-between">
            <Skeleton width="w-12" height="h-3" />
            <Skeleton width="w-16" height="h-3" />
          </div>
        </div>
      </div>
    </div>
  );
};

// Game board skeleton
export const GameBoardSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 safe-area-top safe-area-bottom">
      {/* Header skeleton */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto padding-mobile">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Skeleton width="w-6" height="h-6" />
              <Skeleton width="w-32" height="h-6" />
            </div>
            <Skeleton width="w-16" height="h-4" />
          </div>
        </div>
      </header>

      {/* Main content skeleton */}
      <main className="max-w-4xl mx-auto padding-mobile pb-8">
        <div className="spacing-mobile">
          {/* Status indicator skeleton */}
          <div className="text-center">
            <Skeleton width="w-32" height="h-8" rounded className="mx-auto" />
          </div>

          {/* Content grid skeleton */}
          <div className="space-y-4 lg:space-y-0 lg:grid lg:grid-cols-4 lg:gap-6">
            {/* Laws section skeleton */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 mobile-card">
                <Skeleton width="w-24" height="h-6" className="mb-4" />
                
                {/* Law cards skeleton */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <LawCardSkeleton key={i} />
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar skeleton */}
            <div className="lg:col-span-1 space-y-4">
              {/* Timer skeleton */}
              <div className="bg-white rounded-lg border border-gray-200 mobile-card">
                <Skeleton width="w-16" height="h-4" className="mx-auto mb-4" />
                <Skeleton width="w-20" height="h-20" rounded className="mx-auto mb-3" />
                <Skeleton width="w-24" height="h-3" className="mx-auto" />
              </div>
              
              {/* Info skeleton */}
              <div className="bg-gray-50 rounded-lg border border-gray-200 mobile-card">
                <Skeleton width="w-16" height="h-4" className="mb-3" />
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Skeleton width="w-12" height="h-3" />
                    <Skeleton width="w-4" height="h-3" />
                  </div>
                  <div className="flex justify-between">
                    <Skeleton width="w-12" height="h-3" />
                    <Skeleton width="w-6" height="h-3" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
