import { createContext, useCallback, useContext, useState } from 'react';
import { X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [liveMessage, setLiveMessage] = useState('');

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message, variant = 'info', durationMs = 4500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      setLiveMessage(message);

      if (durationMs > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, durationMs);
      }
    },
    []
  );

  return (
    <ToastContext.Provider value={{ notify, dismiss }}>
      {children}
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>
      <div className="sp-toast-region no-print" role="region" aria-label="Notifications">
        {toasts.map((toast) => (
          <div key={toast.id} className="sp-toast" data-variant={toast.variant}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Close notification"
              style={{
                background: 'transparent',
                border: '1px solid currentColor',
                color: 'inherit',
                cursor: 'pointer',
                padding: '0.2rem',
                display: 'inline-flex',
                minBlockSize: '28px',
                minInlineSize: '28px',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return ctx;
}
