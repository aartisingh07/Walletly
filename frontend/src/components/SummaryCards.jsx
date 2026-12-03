import { CalendarDays, Hash, TrendingUp, Wallet } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency, formatMonthLabel } from '../utils/formatters';

export default function SummaryCards({ metrics }) {
  const { settings } = useSettings();
  const {
    totalExpenses,
    currentMonthSpending,
    currentMonthKey,
    transactionCount,
    averageExpense,
  } = metrics;

  const budget = Number(settings.monthlyBudget) || 0;
  const budgetRatio = budget > 0 ? Math.min((currentMonthSpending / budget) * 100, 100) : 0;
  const isOverBudget = budget > 0 && currentMonthSpending > budget;

  const cards = [
    {
      label: 'Total Expenses',
      value: formatCurrency(totalExpenses, settings.currencySymbol),
      meta: 'All-time cumulative spend',
      icon: Wallet,
    },
    {
      label: 'Current Month Spending',
      value: formatCurrency(currentMonthSpending, settings.currencySymbol),
      meta:
        budget > 0
          ? `${Math.round((currentMonthSpending / budget) * 100)}% of ${formatCurrency(budget, settings.currencySymbol)} budget (${formatMonthLabel(currentMonthKey)})`
          : formatMonthLabel(currentMonthKey, true),
      icon: CalendarDays,
      showBudgetBar: budget > 0,
    },
    {
      label: 'Number of Transactions',
      value: String(transactionCount),
      meta: transactionCount === 1 ? '1 recorded entry' : `${transactionCount} recorded entries`,
      icon: Hash,
    },
    {
      label: 'Average Expense',
      value: formatCurrency(averageExpense, settings.currencySymbol),
      meta: 'Mean spend per transaction',
      icon: TrendingUp,
    },
  ];

  return (
    <section className="summary-grid" aria-label="Expense summary metrics">
      {cards.map((card) => {
        const IconComponent = card.icon;
        return (
          <article key={card.label} className="summary-card">
            <div className="summary-card-top">
              <span className="summary-label">{card.label}</span>
              <div className="summary-icon">
                <IconComponent size={18} />
              </div>
            </div>
            <div className="summary-value tabular-nums">{card.value}</div>
            {card.showBudgetBar && (
              <div className="budget-progress-track" aria-hidden="true">
                <div
                  className={`budget-progress-fill ${isOverBudget ? 'over' : ''}`}
                  style={{ width: `${budgetRatio}%` }}
                />
              </div>
            )}
            <div className="summary-meta">{card.meta}</div>
          </article>
        );
      })}
    </section>
  );
}
