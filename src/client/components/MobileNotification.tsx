import React, { useEffect, useState } from 'react';
import { isMobile } from '../utils/performance';

interface MobileNotificationProps {
  type: 'error' | 'warning' | 'info' | 'success';
  message: string;
  onClose: () => void;
  autoClose?: boolean;
  duration?: number;
  className?: string;
}

export const MobileNotification: React.FC<MobileNotificationProps> = ({
  type,
  message,
  onClose,
  autoClose = true,
  duration = 5000,
  className = ''
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const mobile = isMobile();

  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Allow fade out animation
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [autoClose, duration, onClose]);

  const typeStyles = {
    error: 'bg-red-100 border-red-400 text-red-800',
    warning: 'bg-yellow-100 border-yellow-400 text-yellow-800',
    info: 'bg-blue-100 border-blue-400 text-blue-800',
    success: 'bg-green-100 border-green-400 text-green-800'
  };

  const typeIcons = {
    error: '⚠️',
    warning: '⚠️',
    info: 'ℹ️',
    success: '✅'
  };

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  return (
    <div
      className={`
        fixed z-50 transition-all duration-300 ease-in-out
        ${mobile ? 'bottom-4 left-4 right-4' : 'top-4 left-1/2 transform -translate-x-1/2'}
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
        ${className}
      `}
    >
      <div
        className={`
          border rounded-lg shadow-lg flex items-center space-x-2 p-3 sm:p-4
          ${typeStyles[type]}
          ${mobile ? 'text-sm' : 'text-base'}
          max-w-md mx-auto
        `}
      >
        <span className="flex-shrink-0 text-lg">
          {typeIcons[type]}
        </span>
        <span className="flex-1 font-medium">
          {message}
        </span>
        <button
          onClick={handleClose}
          className="flex-shrink-0 text-lg font-bold hover:opacity-70 transition-opacity touch-button"
          aria-label="Close notification"
        >
          ×
        </button>
      </div>
    </div>
  );
};

// Hook for managing notifications
export function useNotifications() {
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    type: 'error' | 'warning' | 'info' | 'success';
    message: string;
    autoClose?: boolean;
    duration?: number;
  }>>([]);

  const addNotification = (
    type: 'error' | 'warning' | 'info' | 'success',
    message: string,
    options?: { autoClose?: boolean; duration?: number }
  ) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, {
      id,
      type,
      message,
      autoClose: options?.autoClose ?? true,
      duration: options?.duration ?? 5000
    }]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll,
    // Convenience methods
    showError: (message: string, options?: { autoClose?: boolean; duration?: number }) => 
      addNotification('error', message, options),
    showWarning: (message: string, options?: { autoClose?: boolean; duration?: number }) => 
      addNotification('warning', message, options),
    showInfo: (message: string, options?: { autoClose?: boolean; duration?: number }) => 
      addNotification('info', message, options),
    showSuccess: (message: string, options?: { autoClose?: boolean; duration?: number }) => 
      addNotification('success', message, options)
  };
}

// Notification container component
interface NotificationContainerProps {
  notifications: Array<{
    id: string;
    type: 'error' | 'warning' | 'info' | 'success';
    message: string;
    autoClose?: boolean;
    duration?: number;
  }>;
  onRemove: (id: string) => void;
}

export const NotificationContainer: React.FC<NotificationContainerProps> = ({
  notifications,
  onRemove
}) => {
  return (
    <>
      {notifications.map(notification => (
        <MobileNotification
          key={notification.id}
          type={notification.type}
          message={notification.message}
          onClose={() => onRemove(notification.id)}
          autoClose={notification.autoClose}
          duration={notification.duration}
        />
      ))}
    </>
  );
};
