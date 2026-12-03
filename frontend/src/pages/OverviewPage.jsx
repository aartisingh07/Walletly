import ChartsSection from '../components/ChartsSection';
import RecentTransactions from '../components/RecentTransactions';
import { ErrorState, LoadingState } from '../components/StateFeedback';
import SummaryCards from '../components/SummaryCards';

export default function OverviewPage({
  metrics,
  monthlySummary,
  loading,
  error,
  onRetry,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
}) {
  if (loading) {
    return <LoadingState message="Loading your dashboard overview..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  return (
    <>
      <SummaryCards metrics={metrics} />

      <ChartsSection
        monthlySummary={monthlySummary}
        distribution={metrics.distribution}
      />

      <RecentTransactions
        expenses={metrics.sortedExpenses}
        onEdit={onEditExpense}
        onDelete={onDeleteExpense}
        onAddExpense={onAddExpense}
        limit={5}
      />
    </>
  );
}
