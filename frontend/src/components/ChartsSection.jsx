import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency } from '../utils/formatters';
import { EmptyState } from './StateFeedback';

const PIE_COLORS = [
  '#0A4F25',
  '#156D37',
  '#238A4B',
  '#3CA665',
  '#6CC28C',
  '#A5D9B8',
];

function CurrencyTooltip({ active, payload, label, currencySymbol }) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-label">{label || entry.name}</div>
      <div className="chart-tooltip-value tabular-nums">
        {formatCurrency(entry.value, currencySymbol)}
      </div>
    </div>
  );
}

function formatCompactAxis(value, symbol) {
  if (value >= 100000) return `${symbol}${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `${symbol}${(value / 1000).toFixed(0)}k`;
  return `${symbol}${value}`;
}

export default function ChartsSection({ monthlySummary, distribution }) {
  const { settings } = useSettings();
  const { currencySymbol } = settings;

  return (
    <section className="charts-grid" aria-label="Expense Overview Charts">
      {/* Monthly Spending Bar Chart */}
      <article className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Monthly Spending</h2>
            <p className="card-subtitle">Total expenses aggregated by month</p>
          </div>
        </div>
        <div className="card-body">
          {monthlySummary.length === 0 ? (
            <EmptyState
              title="No monthly data"
              description="Add expenses to view your monthly spending comparison."
            />
          ) : (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlySummary}
                  margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6ECE8" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#536459', fontSize: 12 }}
                    axisLine={{ stroke: '#E2E8E4' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => formatCompactAxis(v, currencySymbol)}
                    tick={{ fill: '#536459', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={56}
                  />
                  <Tooltip
                    cursor={{ fill: '#F0F7F2' }}
                    content={<CurrencyTooltip currencySymbol={currencySymbol} />}
                  />
                  <Bar
                    dataKey="total"
                    name="Monthly Total"
                    fill="#0A4F25"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={54}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </article>

      {/* Monthly Spending Trend Line Chart */}
      <article className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Monthly Spending Trend</h2>
            <p className="card-subtitle">Spending progression across months</p>
          </div>
        </div>
        <div className="card-body">
          {monthlySummary.length === 0 ? (
            <EmptyState
              title="No trend data"
              description="Monthly trend lines will appear once expenses are logged."
            />
          ) : (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={monthlySummary}
                  margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6ECE8" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#536459', fontSize: 12 }}
                    axisLine={{ stroke: '#E2E8E4' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => formatCompactAxis(v, currencySymbol)}
                    tick={{ fill: '#536459', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={56}
                  />
                  <Tooltip content={<CurrencyTooltip currencySymbol={currencySymbol} />} />
                  <Line
                    type="monotone"
                    dataKey="total"
                    name="Trend"
                    stroke="#0A4F25"
                    strokeWidth={2.5}
                    dot={{ r: 5, fill: '#0A4F25', stroke: '#FFFFFF', strokeWidth: 2 }}
                    activeDot={{ r: 7, fill: '#156D37', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </article>

      {/* Expense Distribution Pie Chart */}
      <article className="card chart-card-full">
        <div className="card-header">
          <div>
            <h2 className="card-title">Expense Distribution</h2>
            <p className="card-subtitle">Share of total spending by expense category</p>
          </div>
        </div>
        <div className="card-body">
          {distribution.length === 0 ? (
            <EmptyState
              title="No distribution data"
              description="Add expenses to see how your spending is distributed."
            />
          ) : (
            <div className="pie-layout">
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={106}
                      paddingAngle={2}
                    >
                      {distribution.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                          stroke="#FFFFFF"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CurrencyTooltip currencySymbol={currencySymbol} />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="pie-legend">
                {distribution.map((item, idx) => (
                  <div key={item.name} className="pie-legend-item">
                    <div className="pie-legend-left">
                      <span
                        className="pie-swatch"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <span className="pie-legend-name">{item.name}</span>
                    </div>
                    <div className="pie-legend-right">
                      <span className="pie-legend-amount tabular-nums">
                        {formatCurrency(item.value, currencySymbol)}
                      </span>
                      <span className="pie-legend-pct tabular-nums">
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </section>
  );
}
