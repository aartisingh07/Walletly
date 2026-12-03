import { ArrowDownRight, ArrowUpRight, CalendarRange, Trophy } from 'lucide-react';
import { useMemo } from 'react';
import ChartsSection from '../components/ChartsSection';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback';
import { useSettings } from '../context/SettingsContext';
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  parseBackendDate,
} from '../utils/formatters';

export default function AnalyticsPage({
  expenses,
  monthlySummary,
  metrics,
  loading,
  error,
  onRetry,
}) {
  const { settings } = useSettings();
  const { totalExpenses } = metrics;

  const insights = useMemo(() => {
    if (expenses.length === 0) {
      return {
        highest: null,
        lowest: null,
        peakMonth: null,
        monthlyBreakdown: [],
      };
    }

    let highest = expenses[0];
    let lowest = expenses[0];

    for (const item of expenses) {
      if ((Number(item.value) || 0) > (Number(highest.value) || 0)) highest = item;
      if ((Number(item.value) || 0) < (Number(lowest.value) || 0)) lowest = item;
    }

    let peakMonth = monthlySummary[0] || null;
    for (const entry of monthlySummary) {
      if (!peakMonth || entry.total > peakMonth.total) {
        peakMonth = entry;
      }
    }

    const countsByMonth = new Map();
    for (const item of expenses) {
      const parsed = parseBackendDate(item.date);
      if (!parsed) continue;
      const key = `${String(parsed.getMonth() + 1).padStart(2, '0')}-${parsed.getFullYear()}`;
      countsByMonth.set(key, (countsByMonth.get(key) || 0) + 1);
    }

    const grandTotal = totalExpenses || 0;
    const monthlyBreakdown = [...monthlySummary]
      .reverse()
      .map((entry) => ({
        ...entry,
        fullLabel: formatMonthLabel(entry.month, true),
        count: countsByMonth.get(entry.month) || 0,
        share: grandTotal > 0 ? (entry.total / grandTotal) * 100 : 0,
      }));

    return {
      highest,
      lowest,
      peakMonth,
      monthlyBreakdown,
    };
  }, [expenses, monthlySummary, totalExpenses]);

  if (loading) {
    return <LoadingState message="Crunching spending analytics..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  return (
    <>
      <section className="summary-grid" aria-label="Analytics highlights">
        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Highest Expense</span>
            <div className="summary-icon">
              <ArrowUpRight size={18} />
            </div>
          </div>
          <div className="summary-value tabular-nums">
            {insights.highest
              ? formatCurrency(insights.highest.value, settings.currencySymbol)
              : formatCurrency(0, settings.currencySymbol)}
          </div>
          <div className="summary-meta">
            {insights.highest
              ? `${insights.highest.name} (${formatDisplayDate(insights.highest.date, settings.dateFormat)})`
              : 'No data available'}
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Lowest Expense</span>
            <div className="summary-icon">
              <ArrowDownRight size={18} />
            </div>
          </div>
          <div className="summary-value tabular-nums">
            {insights.lowest
              ? formatCurrency(insights.lowest.value, settings.currencySymbol)
              : formatCurrency(0, settings.currencySymbol)}
          </div>
          <div className="summary-meta">
            {insights.lowest
              ? `${insights.lowest.name} (${formatDisplayDate(insights.lowest.date, settings.dateFormat)})`
              : 'No data available'}
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Peak Spending Month</span>
            <div className="summary-icon">
              <Trophy size={18} />
            </div>
          </div>
          <div className="summary-value tabular-nums">
            {insights.peakMonth
              ? formatCurrency(insights.peakMonth.total, settings.currencySymbol)
              : formatCurrency(0, settings.currencySymbol)}
          </div>
          <div className="summary-meta">
            {insights.peakMonth
              ? formatMonthLabel(insights.peakMonth.month, true)
              : 'No monthly totals'}
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Active Months</span>
            <div className="summary-icon">
              <CalendarRange size={18} />
            </div>
          </div>
          <div className="summary-value tabular-nums">{monthlySummary.length}</div>
          <div className="summary-meta">Months with recorded spending</div>
        </article>
      </section>

      <ChartsSection
        monthlySummary={monthlySummary}
        distribution={metrics.distribution}
      />

      <section className="card" aria-label="Monthly Summary Breakdown">
        <div className="card-header">
          <div>
            <h2 className="card-title">Monthly Breakdown</h2>
            <p className="card-subtitle">Aggregated directly from /api/expenses/summary/monthly</p>
          </div>
        </div>

        {insights.monthlyBreakdown.length === 0 ? (
          <EmptyState
            title="No monthly breakdown available"
            description="Record expenses to see monthly totals and spending share."
          />
        ) : (
          <div className="table-wrapper">
            <table className="expense-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Transactions</th>
                  <th className="text-right">Total Spend</th>
                  <th className="text-right">Share of Total</th>
                </tr>
              </thead>
              <tbody>
                {insights.monthlyBreakdown.map((row) => (
                  <tr key={row.month}>
                    <td style={{ fontWeight: 600 }}>{row.fullLabel}</td>
                    <td>{row.count}</td>
                    <td className="text-right amount-cell tabular-nums">
                      {formatCurrency(row.total, settings.currencySymbol)}
                    </td>
                    <td className="text-right tabular-nums">
                      <span className="pie-legend-pct">{row.share.toFixed(1)}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
