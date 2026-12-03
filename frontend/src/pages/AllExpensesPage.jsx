import { Plus, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import ExpenseTable from '../components/ExpenseTable';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback';
import { useSettings } from '../context/SettingsContext';
import {
  formatCurrency,
  formatMonthLabel,
  parseBackendDate,
} from '../utils/formatters';

export default function AllExpensesPage({
  expenses,
  monthlySummary,
  loading,
  error,
  onRetry,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
}) {
  const { settings } = useSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  const monthOptions = useMemo(() => {
    return monthlySummary.map((item) => ({
      value: item.month,
      label: formatMonthLabel(item.month, true),
    }));
  }, [monthlySummary]);

  const filteredExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = expenses.filter((expense) => {
      const matchesName = !query || (expense.name || '').toLowerCase().includes(query);
      if (!matchesName) return false;

      if (selectedMonth !== 'all') {
        const parsed = parseBackendDate(expense.date);
        if (!parsed) return false;
        const key = `${String(parsed.getMonth() + 1).padStart(2, '0')}-${parsed.getFullYear()}`;
        if (key !== selectedMonth) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'date-desc') {
        return (parseBackendDate(b.date)?.getTime() ?? 0) - (parseBackendDate(a.date)?.getTime() ?? 0);
      }
      if (sortBy === 'date-asc') {
        return (parseBackendDate(a.date)?.getTime() ?? 0) - (parseBackendDate(b.date)?.getTime() ?? 0);
      }
      if (sortBy === 'amount-desc') {
        return (Number(b.value) || 0) - (Number(a.value) || 0);
      }
      if (sortBy === 'amount-asc') {
        return (Number(a.value) || 0) - (Number(b.value) || 0);
      }
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [expenses, searchQuery, selectedMonth, sortBy]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + (Number(item.value) || 0), 0),
    [filteredExpenses]
  );

  const hasActiveFilters = searchQuery.trim() !== '' || selectedMonth !== 'all';

  if (loading) {
    return <LoadingState message="Loading all expenses..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  return (
    <section className="card" aria-label="All Expenses">
      <div className="card-header">
        <div>
          <h2 className="card-title">All Expenses</h2>
          <p className="card-subtitle">
            Showing {filteredExpenses.length} of {expenses.length} transactions &bull; Filtered total:{' '}
            <strong className="tabular-nums" style={{ color: 'var(--color-primary)' }}>
              {formatCurrency(filteredTotal, settings.currencySymbol)}
            </strong>
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onAddExpense}>
          <Plus size={15} />
          <span>New Expense</span>
        </button>
      </div>

      <div className="filters-bar">
        <div className="filters-controls">
          <div className="input-with-icon">
            <Search size={15} className="input-icon" />
            <input
              type="text"
              className="input"
              placeholder="Search expenses by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search expenses by name"
            />
          </div>

          <select
            className="select select-compact"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label="Filter by month"
          >
            <option value="all">All Months</option>
            {monthOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            className="select select-compact"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort expenses"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
            <option value="name-asc">Name (A–Z)</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setSearchQuery('');
                setSelectedMonth('all');
              }}
            >
              <X size={14} />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          title="No expenses found"
          description="You have not recorded any expenses yet. Create one to start tracking."
          actionLabel="Add First Expense"
          onAction={onAddExpense}
        />
      ) : filteredExpenses.length === 0 ? (
        <EmptyState
          title="No matching expenses"
          description="Try adjusting your search query or month filter."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearchQuery('');
            setSelectedMonth('all');
          }}
        />
      ) : (
        <ExpenseTable
          expenses={filteredExpenses}
          onEdit={onEditExpense}
          onDelete={onDeleteExpense}
        />
      )}
    </section>
  );
}
