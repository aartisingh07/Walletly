import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ExpenseTable from './ExpenseTable';
import { EmptyState } from './StateFeedback';

export default function RecentTransactions({
  expenses,
  onEdit,
  onDelete,
  onAddExpense,
  limit = 5,
}) {
  const recent = expenses.slice(0, limit);

  return (
    <section className="card" aria-label="Recent Transactions">
      <div className="card-header">
        <div>
          <h2 className="card-title">Recent Transactions</h2>
          <p className="card-subtitle">
            Latest {Math.min(limit, expenses.length)} of {expenses.length} recorded expenses
          </p>
        </div>
        <Link to="/expenses" className="link-action">
          <span>View All</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      {recent.length === 0 ? (
        <EmptyState
          title="No transactions yet"
          description="Your recent expenses will appear here once you add one."
          actionLabel="Add Expense"
          onAction={onAddExpense}
        />
      ) : (
        <ExpenseTable expenses={recent} onEdit={onEdit} onDelete={onDelete} />
      )}
    </section>
  );
}
