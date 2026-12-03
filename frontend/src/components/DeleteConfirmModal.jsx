import { AlertTriangle, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { getApiErrorMessage } from '../services/api';
import { formatCurrency, formatDisplayDate } from '../utils/formatters';

export default function DeleteConfirmModal({
  expense,
  onClose,
  onConfirm,
  deleting,
}) {
  const { settings } = useSettings();
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, deleting]);

  if (!expense) return null;

  const handleConfirm = async () => {
    setError('');
    try {
      await onConfirm(expense.id);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="delete-modal-title" className="modal-title">
            Delete Expense
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            disabled={deleting}
            aria-label="Close confirmation dialog"
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="form-alert" role="alert">
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}

          <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-secondary)' }}>
            Are you sure you want to delete this expense? This action removes the record permanently from your tracker.
          </p>

          <div
            style={{
              padding: '14px',
              borderRadius: '10px',
              backgroundColor: 'var(--color-surface-muted)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--color-text)' }}>
                {expense.name}
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {formatDisplayDate(expense.date, settings.dateFormat)}
              </div>
            </div>
            <div className="tabular-nums" style={{ fontWeight: 700, fontSize: '15px', color: 'var(--color-danger)' }}>
              {formatCurrency(expense.value, settings.currencySymbol)}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleConfirm}
            disabled={deleting}
          >
            {deleting && <Loader2 size={15} className="spin" />}
            <span>Delete Expense</span>
          </button>
        </div>
      </div>
    </div>
  );
}
