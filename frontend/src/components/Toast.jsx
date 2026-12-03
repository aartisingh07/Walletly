import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;

  return (
    <div className="toast-container" aria-live="polite">
      <div className={`toast ${toast.type === 'error' ? 'error' : 'success'}`}>
        {toast.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
