import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);
let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', duration = 3000) => {
      const id = ++idCounter;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`liquid-glass elevation-1 rounded-lg px-5 py-3 shadow-lg flex items-center gap-3 animate-fadeIn border-l-4 ${
              toast.type === 'error'
                ? 'border-l-error'
                : toast.type === 'info'
                ? 'border-l-secondary'
                : 'border-l-primary'
            }`}
          >
            <span
              className={`material-symbols-outlined text-lg ${
                toast.type === 'error' ? 'text-error' : 'text-primary'
              }`}
            >
              {toast.type === 'error' ? 'error' : toast.type === 'info' ? 'info' : 'check_circle'}
            </span>
            <p className="font-body-md text-body-md text-on-surface">{toast.message}</p>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
