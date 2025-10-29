// Network error detection and classification
export const isNetworkError = (error: Error | string): boolean => {
  const errorMessage = typeof error === 'string' ? error : error.message;
  const networkErrorPatterns = [
    'fetch',
    'network',
    'connection',
    'timeout',
    'offline',
    'ERR_NETWORK',
    'ERR_INTERNET_DISCONNECTED',
    'Failed to fetch',
    'NetworkError',
    'AbortError'
  ];
  
  return networkErrorPatterns.some(pattern => 
    errorMessage.toLowerCase().includes(pattern.toLowerCase())
  );
};

export const isServerError = (error: Error | string): boolean => {
  const errorMessage = typeof error === 'string' ? error : error.message;
  return /HTTP 5\d\d/.test(errorMessage) || errorMessage.includes('Internal Server Error');
};

export const isClientError = (error: Error | string): boolean => {
  const errorMessage = typeof error === 'string' ? error : error.message;
  return /HTTP 4\d\d/.test(errorMessage) && !errorMessage.includes('HTTP 408'); // Exclude timeout
};

export const isTimeoutError = (error: Error | string): boolean => {
  const errorMessage = typeof error === 'string' ? error : error.message;
  return errorMessage.includes('timeout') || errorMessage.includes('HTTP 408');
};

// Retry logic with exponential backoff
export interface RetryOptions {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffFactor: number;
  shouldRetry?: (error: Error) => boolean;
}

export const defaultRetryOptions: RetryOptions = {
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  backoffFactor: 2,
  shouldRetry: (error: Error) => isNetworkError(error) || isServerError(error) || isTimeoutError(error)
};

export const withRetry = async <T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> => {
  const config = { ...defaultRetryOptions, ...options };
  let lastError: Error;
  
  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      // Don't retry if this is the last attempt or if we shouldn't retry this error
      if (attempt === config.maxAttempts || !config.shouldRetry?.(lastError)) {
        throw lastError;
      }
      
      // Calculate delay with exponential backoff
      const delay = Math.min(
        config.baseDelay * Math.pow(config.backoffFactor, attempt - 1),
        config.maxDelay
      );
      
      console.log(`Attempt ${attempt} failed, retrying in ${delay}ms:`, lastError.message);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError!;
};

// Offline detection
export const isOnline = (): boolean => {
  return navigator.onLine;
};

export const waitForOnline = (): Promise<void> => {
  return new Promise((resolve) => {
    if (isOnline()) {
      resolve();
      return;
    }
    
    const handleOnline = () => {
      window.removeEventListener('online', handleOnline);
      resolve();
    };
    
    window.addEventListener('online', handleOnline);
  });
};

// User-friendly error messages
export const getUserFriendlyErrorMessage = (error: Error | string): string => {
  const errorMessage = typeof error === 'string' ? error : error.message;
  
  if (!isOnline()) {
    return 'You appear to be offline. Please check your internet connection.';
  }
  
  if (isNetworkError(errorMessage)) {
    return 'Connection problem. Please check your internet and try again.';
  }
  
  if (isServerError(errorMessage)) {
    return 'Parliament servers are experiencing issues. Please try again in a moment.';
  }
  
  if (isTimeoutError(errorMessage)) {
    return 'Request timed out. The parliament servers might be busy.';
  }
  
  if (errorMessage.includes('already voted') || errorMessage.includes('Already voted!')) {
    return 'Already voted! You can only vote once per round.';
  }
  
  if (errorMessage.includes('round ended') || errorMessage.includes('voting closed') || errorMessage.includes('voting time has expired')) {
    return 'Voting for this round has ended. Wait for the next round to begin.';
  }
  
  if (errorMessage.includes('rate limit') || errorMessage.includes('too many requests') || errorMessage.includes('slow down')) {
    return 'Please slow down and try again in a moment.';
  }
  
  if (errorMessage.includes('vote submission already in progress')) {
    return 'Please wait, your vote is being processed.';
  }
  
  if (isClientError(errorMessage)) {
    return 'Invalid request. Please refresh the page and try again.';
  }
  
  // Generic fallback
  return 'Something went wrong. Please try again.';
};

// Error reporting (for analytics/monitoring)
export interface ErrorReport {
  message: string;
  stack?: string | undefined;
  url: string;
  userAgent: string;
  timestamp: number;
  userId?: string | undefined;
  gameState?: any;
  additionalContext?: Record<string, any> | undefined;
}

export const createErrorReport = (
  error: Error,
  additionalContext?: Record<string, any>
): ErrorReport => {
  return {
    message: error.message,
    stack: error.stack || undefined,
    url: window.location.href,
    userAgent: navigator.userAgent,
    timestamp: Date.now(),
    additionalContext,
  };
};

// Circuit breaker pattern for failing services
export class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'closed' | 'open' | 'half-open' = 'closed';
  
  constructor(
    private failureThreshold: number = 5,
    private recoveryTimeout: number = 30000 // 30 seconds
  ) {}
  
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      if (Date.now() - this.lastFailureTime > this.recoveryTimeout) {
        this.state = 'half-open';
      } else {
        throw new Error('Circuit breaker is open - service temporarily unavailable');
      }
    }
    
    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  private onSuccess() {
    this.failures = 0;
    this.state = 'closed';
  }
  
  private onFailure() {
    this.failures++;
    this.lastFailureTime = Date.now();
    
    if (this.failures >= this.failureThreshold) {
      this.state = 'open';
    }
  }
  
  getState() {
    return this.state;
  }
  
  reset() {
    this.failures = 0;
    this.state = 'closed';
  }
}

// Global error handler setup
export const setupGlobalErrorHandling = (onError?: (error: ErrorReport) => void) => {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    
    const error = event.reason instanceof Error 
      ? event.reason 
      : new Error(String(event.reason));
      
    const report = createErrorReport(error, {
      type: 'unhandledrejection',
      promise: event.promise
    });
    
    onError?.(report);
    
    // Prevent the default browser behavior
    event.preventDefault();
  });
  
  // Handle uncaught errors
  window.addEventListener('error', (event) => {
    console.error('Uncaught error:', event.error);
    
    const error = event.error instanceof Error 
      ? event.error 
      : new Error(event.message);
      
    const report = createErrorReport(error, {
      type: 'uncaught',
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno
    });
    
    onError?.(report);
  });
  
  // Handle network status changes
  window.addEventListener('online', () => {
    console.log('Network connection restored');
  });
  
  window.addEventListener('offline', () => {
    console.log('Network connection lost');
  });
};
