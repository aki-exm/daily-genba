import React from 'react';
import type { ToastState } from '../hooks/useToast';

export interface ToastProps {
  toast: ToastState | null;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  if (!toast) return null;

  return (
    <div
      className={`toast toast-${toast.tone}`}
      role={toast.tone === 'error' ? 'alert' : 'status'}
      aria-live={toast.tone === 'error' ? 'assertive' : 'polite'}
    >
      <span className="toast-message">{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        className="toast-close"
        aria-label="通知を閉じる"
      >
        ×
      </button>
    </div>
  );
};

export default Toast;
