import React, { useState, createContext, useContext, useCallback } from 'react';
import { Toast } from '../components/common/Toast';

const ToastContext = createContext(null);

export const useToastTrigger = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // Graceful fallback so pages don't crash if provider is missing
    return { triggerToast: () => {} };
  }
  return ctx;
};

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  const triggerToast = useCallback((message, type = 'success', duration = 3000) => {
    setToast({ message, type, duration });
  }, []);

  const handleCloseToast = () => {
    setToast(null);
  };

  return (
    <ToastContext.Provider value={{ triggerToast }}>
      {children}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          duration={toast.duration}
          onClose={handleCloseToast}
        />
      )}
    </ToastContext.Provider>
  );
};
