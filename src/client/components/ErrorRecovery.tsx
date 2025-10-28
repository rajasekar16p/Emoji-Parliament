import React, { useState, useEffect } from 'react';
import { getUserFriendlyErrorMessage, isNetworkError, isServerError } from '../utils/errorHandling';
import { LoadingSpinner } from './LoadingSpinner';

interface ErrorRecoveryProps {
  error: Error | string;
  onRetry: () => Promise<void> | void;
  onReset?: () => void;
  maxRetries?: number;
  showDetails?: boolean;
  className?: string;
}

export const ErrorRecovery: React.FC<ErrorRecoveryProps> = ({
  error,
  onRetry,
  onReset,
  maxRetries = 3,
  showDetails = false,
  className = ''
}) => {
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const [autoRetryEnabled, setAutoRetryEnabled] = useState(true);

  const errorMessage = typeof error === 'string' ? error : error.message;
  const friendlyMessage = getUserFriendlyErrorMessage(error);
  const canRetry = retryCount < maxRetries;
  const shouldAutoRetry = isNetworkError(error) || isServerError(error);

  // Auto-retry for network/server errors
  useEffect(() => {
    if (shouldAutoRetry && autoRetryEnabled && canRetry && !isRetrying) {
      const delay = Math.min(1000 * Math.pow(2, retryCount), 10000); // Exponential backoff, max 10s
      
      const timer = setTimeout(async () => {
        await handleRetry();
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [shouldAutoRetry, autoRetryEnabled, canRetry, isRetrying, retryCount]);

  const handleRetry = async () => {
    if (isRetrying || !canRetry) return;

    setIsRetrying(true);
    setRetryCount(prev => prev + 1);

    try {
      await onRetry();
    } catch (retryError) {
      console.error('Retry failed:', retryError);
      // Error will be handled by parent component
    } finally {
      setIsRetrying(false);
    }
  };

  const handleManualRetry = async () => {
    setAutoRetryEnabled(false);
    await handleRetry();
  };

  const handleReset = () => {
    setRetryCount(0);
    setAutoRetryEnabled(true);
    setIsRetrying(false);
    onReset?.();
  };

  const getErrorIcon = () => {
    if (isNetworkError(error)) return '📡';
    if (isServerError(error)) return '🏛️';
    return '⚠️';
  };

  const getErrorTitle = () => {
    if (isNetworkError(error)) return 'Connection Problem';
    if (isServerError(error)) return 'Parliament Server Issue';
    return 'Something Went Wrong';
  };

  return (
    <div className={`text-center max-w-md mx-auto p-6 ${className}`}>
      <div className="text-4xl mb-4">{getErrorIcon()}</div>
      
      <h3 className="text-lg font-semibold text-gray-800 mb-2">
        {getErrorTitle()}
      </h3>
      
      <p className="text-gray-600 mb-4">
        {friendlyMessage}
      </p>

      {/* Auto-retry indicator */}
      {shouldAutoRetry && autoRetryEnabled && canRetry && !isRetrying && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <div className="flex items-center justify-center space-x-2 text-blue-700">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-sm">
              Auto-retrying in {Math.min(1000 * Math.pow(2, retryCount), 10000) / 1000}s...
            </span>
          </div>
          <button
            onClick={() => setAutoRetryEnabled(false)}
            className="text-blue-600 hover:text-blue-800 text-xs underline mt-1"
          >
            Cancel auto-retry
          </button>
        </div>
      )}

      {/* Retry status */}
      {isRetrying && (
        <div className="flex items-center justify-center space-x-2 mb-4">
          <LoadingSpinner size="sm" />
          <span className="text-sm text-gray-600">Retrying...</span>
        </div>
      )}

      {/* Retry count indicator */}
      {retryCount > 0 && (
        <p className="text-xs text-gray-500 mb-4">
          Attempt {retryCount} of {maxRetries}
        </p>
      )}

      {/* Action buttons */}
      <div className="space-y-3">
        {canRetry && (
          <button
            onClick={handleManualRetry}
            disabled={isRetrying}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isRetrying ? 'Retrying...' : 'Try Again'}
          </button>
        )}

        {onReset && (
          <button
            onClick={handleReset}
            className="w-full bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Reset
          </button>
        )}

        <button
          onClick={() => window.location.reload()}
          className="w-full bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
        >
          Reload Page
        </button>
      </div>

      {/* Error details for debugging */}
      {showDetails && process.env.NODE_ENV === 'development' && (
        <details className="mt-4 text-left">
          <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
            Technical Details
          </summary>
          <pre className="mt-2 p-3 bg-gray-100 rounded text-xs text-gray-700 whitespace-pre-wrap">
            {errorMessage}
            {typeof error === 'object' && error.stack && (
              <>
                {'\n\nStack Trace:\n'}
                {error.stack}
              </>
            )}
          </pre>
        </details>
      )}
    </div>
  );
};
