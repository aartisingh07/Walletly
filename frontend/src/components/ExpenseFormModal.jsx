import { AlertCircle, Loader2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getApiErrorMessage } from '../services/api';
import { getTodayInputDate, toBackendDate, toInputDate } from '../utils/formatters';

export default function ExpenseFormModal({
  mode,
  initialExpense,
  fetchSingleExpense,
  onClose,
  onSubmit,
  submitting,
}) {
  const isEditMode = mode === 'edit';
  const isDirtyRef = useRef(false);

  const [name, setName] = useState(() =>
    isEditMode && initialExpense ? initialExpense.name || '' : ''
  );
  const [amount, setAmount] = useState(() =>
    isEditMode && initialExpense && initialExpense.value !== undefined
      ? String(initialExpense.value)
      : ''
  );
  const [date, setDate] = useState(() =>
    isEditMode && initialExpense
      ? toInputDate(initialExpense.date) || getTodayInputDate()
      : getTodayInputDate()
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [syncingRecord, setSyncingRecord] = useState(
    Boolean(isEditMode && initialExpense?.id && fetchSingleExpense)
  );

  useEffect(() => {
    if (!isEditMode || !initialExpense?.id || !fetchSingleExpense) {
      return undefined;
    }

    let active = true;
    fetchSingleExpense(initialExpense.id)
      .then((fresh) => {
        if (!active || !fresh || isDirtyRef.current) return;
        setName(fresh.name || '');
        setAmount(fresh.value !== undefined ? String(fresh.value) : '');
        setDate(toInputDate(fresh.date) || getTodayInputDate());
      })
      .catch(() => {
        // Keep initialExpense values if single fetch fails
      })
      .finally(() => {
        if (active) setSyncingRecord(false);
      });

    return () => {
      active = false;
    };
  }, [isEditMode, initialExpense, fetchSingleExpense]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, submitting]);

  const validate = () => {
    const errors = {};
    const trimmedName = name.trim();
    const numericAmount = Number(amount);

    if (!trimmedName) {
      errors.name = 'Expense name is required.';
    }

    if (amount === '' || Number.isNaN(numericAmount) || !Number.isFinite(numericAmount)) {
      errors.amount = 'Enter a valid numeric amount.';
    } else if (numericAmount <= 0) {
      errors.amount = 'Amount must be greater than zero.';
    }

    if (!date) {
      errors.date = 'Date is required.';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      errors.date = 'Select a valid date.';
    } else {
      const year = Number(date.slice(0, 4));
      if (year < 1900 || year > 2100) {
        errors.date = 'Enter a year between 1900 and 2100.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    if (!validate()) return;

    const payload = {
      name: name.trim(),
      value: Number(amount),
      date: toBackendDate(date),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="expense-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="expense-modal-title" className="modal-title">
            {isEditMode ? 'Edit Expense' : 'Add New Expense'}
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close dialog"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {serverError && (
              <div className="form-alert" role="alert">
                <AlertCircle size={16} />
                <span>{serverError}</span>
              </div>
            )}

            <div className="form-field">
              <label htmlFor="expense-name" className="form-label">
                Expense Name
              </label>
              <input
                id="expense-name"
                type="text"
                className={`input ${fieldErrors.name ? 'has-error' : ''}`}
                placeholder="e.g., Grocery, Lunch, Internet"
                value={name}
                onChange={(e) => {
                  isDirtyRef.current = true;
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
                }}
                disabled={submitting}
                autoFocus
              />
              {fieldErrors.name && <span className="form-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="expense-amount" className="form-label">
                Amount
              </label>
              <input
                id="expense-amount"
                type="number"
                step="0.01"
                min="0.01"
                className={`input ${fieldErrors.amount ? 'has-error' : ''}`}
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  isDirtyRef.current = true;
                  setAmount(e.target.value);
                  if (fieldErrors.amount) setFieldErrors((prev) => ({ ...prev, amount: '' }));
                }}
                disabled={submitting}
              />
              {fieldErrors.amount && <span className="form-error">{fieldErrors.amount}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="expense-date" className="form-label">
                Date
              </label>
              <input
                id="expense-date"
                type="date"
                min="1900-01-01"
                max="2100-12-31"
                className={`input ${fieldErrors.date ? 'has-error' : ''}`}
                value={date}
                onChange={(e) => {
                  isDirtyRef.current = true;
                  setDate(e.target.value);
                  if (fieldErrors.date) setFieldErrors((prev) => ({ ...prev, date: '' }));
                }}
                disabled={submitting}
              />
              {fieldErrors.date && <span className="form-error">{fieldErrors.date}</span>}
            </div>
          </div>

          <div className="modal-footer">
            {syncingRecord && (
              <span
                style={{
                  marginRight: 'auto',
                  fontSize: '12px',
                  color: 'var(--color-text-muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Loader2 size={13} className="spin" />
                Syncing record...
              </span>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting && <Loader2 size={15} className="spin" />}
              <span>{isEditMode ? 'Save Changes' : 'Add Expense'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
