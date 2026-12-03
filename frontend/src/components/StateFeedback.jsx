import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';

export function LoadingState({ message = 'Loading expenses from server...' }) {
  return (
    <div className="card">
      <div className="state-box" role="status" aria-live="polite">
        <div className="state-icon">
          <Loader2 size={22} className="spin" />
        </div>
        <h3 className="state-title">Fetching Data</h3>
        <p className="state-description">{message}</p>
      </div>
    </div>
  );
}

export function ErrorState({ title = 'Unable to load expenses', message, onRetry }) {
  return (
    <div className="card">
      <div className="state-box" role="alert">
        <div className="state-icon error">
          <AlertTriangle size={22} />
        </div>
        <h3 className="state-title">{title}</h3>
        <p className="state-description">{message}</p>
        {onRetry && (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            <RefreshCw size={15} />
            <span>Retry Connection</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  title = 'No expenses recorded yet',
  description = 'Add your first expense to begin tracking spending and monthly trends.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="state-box">
      <div className="state-icon">
        <Inbox size={22} />
      </div>
      <h3 className="state-title">{title}</h3>
      <p className="state-description">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
