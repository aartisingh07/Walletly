import { Calendar, Pencil, Trash2 } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency, formatDisplayDate } from '../utils/formatters';

function getInitials(name) {
  if (!name) return '?';
  const words = name.trim().split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase();
}

export default function ExpenseTable({ expenses, onEdit, onDelete }) {
  const { settings } = useSettings();

  return (
    <>
      {/* Desktop & Tablet Table */}
      <div className="table-wrapper">
        <table className="expense-table">
          <thead>
            <tr>
              <th>Expense Name</th>
              <th>Date</th>
              <th className="text-right">Amount</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
              <tr key={expense.id}>
                <td>
                  <div className="expense-name-cell">
                    <span className="expense-avatar" aria-hidden="true">
                      {getInitials(expense.name)}
                    </span>
                    <span className="expense-name-text">{expense.name}</span>
                  </div>
                </td>
                <td>
                  <span className="date-pill">
                    <Calendar size={13} />
                    {formatDisplayDate(expense.date, settings.dateFormat)}
                  </span>
                </td>
                <td className="text-right amount-cell tabular-nums">
                  {formatCurrency(expense.value, settings.currencySymbol)}
                </td>
                <td>
                  <div className="actions-cell">
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => onEdit(expense)}
                      title={`Edit ${expense.name}`}
                      aria-label={`Edit ${expense.name}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon danger"
                      onClick={() => onDelete(expense)}
                      title={`Delete ${expense.name}`}
                      aria-label={`Delete ${expense.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Responsive Card Layout */}
      <div className="expense-cards-mobile">
        {expenses.map((expense) => (
          <article key={expense.id} className="expense-mobile-card">
            <div className="expense-mobile-top">
              <div className="expense-name-cell">
                <span className="expense-avatar" aria-hidden="true">
                  {getInitials(expense.name)}
                </span>
                <span className="expense-name-text">{expense.name}</span>
              </div>
              <span className="amount-cell tabular-nums">
                {formatCurrency(expense.value, settings.currencySymbol)}
              </span>
            </div>
            <div className="expense-mobile-bottom">
              <span className="date-pill">
                <Calendar size={13} />
                {formatDisplayDate(expense.date, settings.dateFormat)}
              </span>
              <div className="actions-cell">
                <button
                  type="button"
                  className="btn-icon"
                  onClick={() => onEdit(expense)}
                  aria-label={`Edit ${expense.name}`}
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  className="btn-icon danger"
                  onClick={() => onDelete(expense)}
                  aria-label={`Delete ${expense.name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
