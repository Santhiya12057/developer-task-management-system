import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useTaskContext } from '../context/TaskContext';

const TOAST_STYLES = {
  success: 'bg-white border-emerald-200 text-slate-800',
  error: 'bg-white border-rose-200 text-slate-800',
  info: 'bg-white border-indigo-200 text-slate-800',
};

const TOAST_ICONS = {
  success: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
  error: <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />,
  info: <Info className="w-5 h-5 text-indigo-500 shrink-0" />,
};

const ToastContainer = () => {
  const { toasts, dismissToast } = useTaskContext();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-3 p-3.5 rounded-xl border shadow-lg ${
            TOAST_STYLES[toast.type] || TOAST_STYLES.info
          }`}
          role="status"
        >
          {TOAST_ICONS[toast.type] || TOAST_ICONS.info}
          <p className="text-sm font-medium flex-1">{toast.message}</p>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-slate-400 hover:text-slate-600 p-1 rounded"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
