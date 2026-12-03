const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const FULL_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Parses a backend date string ("DD-MM-YYYY") into a local Date object.
 * @param {string} dateStr
 * @returns {Date | null}
 */
export function parseBackendDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.split('-');
  if (parts.length !== 3) return null;

  const day = Number(parts[0]);
  const month = Number(parts[1]);
  const year = Number(parts[2]);

  if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) {
    return null;
  }

  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

/**
 * Converts HTML date input value ("YYYY-MM-DD") to backend format ("DD-MM-YYYY").
 * @param {string} isoDate
 * @returns {string}
 */
export function toBackendDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return '';
  const [year, month, day] = parts;
  return `${day}-${month}-${year}`;
}

/**
 * Converts backend date ("DD-MM-YYYY") to HTML date input format ("YYYY-MM-DD").
 * @param {string} backendDate
 * @returns {string}
 */
export function toInputDate(backendDate) {
  if (!backendDate || typeof backendDate !== 'string') return '';
  const parts = backendDate.split('-');
  if (parts.length !== 3) return '';
  const [day, month, year] = parts;
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's date formatted as "YYYY-MM-DD" for HTML date inputs.
 * @returns {string}
 */
export function getTodayInputDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns the current month key in "MM-YYYY" format.
 * @returns {string}
 */
export function getCurrentMonthKey() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${month}-${now.getFullYear()}`;
}

/**
 * Formats a "DD-MM-YYYY" date string for readable display.
 * @param {string} dateStr
 * @param {'medium' | 'numeric'} style
 * @returns {string}
 */
export function formatDisplayDate(dateStr, style = 'medium') {
  if (style === 'numeric') return dateStr;
  const parsed = parseBackendDate(dateStr);
  if (!parsed) return dateStr;
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = MONTH_NAMES[parsed.getMonth()];
  const year = parsed.getFullYear();
  return `${day} ${month} ${year}`;
}

/**
 * Formats a "MM-YYYY" month key into a short label like "Dec 2026".
 * @param {string} monthKey
 * @param {boolean} full
 * @returns {string}
 */
export function formatMonthLabel(monthKey, full = false) {
  if (!monthKey || typeof monthKey !== 'string') return monthKey;
  const parts = monthKey.split('-');
  if (parts.length !== 2) return monthKey;
  const monthIndex = Number(parts[0]) - 1;
  const year = parts[1];
  const names = full ? FULL_MONTH_NAMES : MONTH_NAMES;
  if (monthIndex < 0 || monthIndex >= names.length) return monthKey;
  return `${names[monthIndex]} ${year}`;
}

/**
 * Sorts monthly summary items chronologically by year then month.
 * @param {Array<{month: string, total: number}>} summary
 * @returns {Array<{month: string, total: number, label: string}>}
 */
export function normalizeMonthlySummary(summary) {
  if (!Array.isArray(summary)) return [];
  return [...summary]
    .sort((a, b) => {
      const [am, ay] = (a.month || '').split('-').map(Number);
      const [bm, by] = (b.month || '').split('-').map(Number);
      if (ay !== by) return (ay || 0) - (by || 0);
      return (am || 0) - (bm || 0);
    })
    .map((item) => ({
      ...item,
      total: Number(item.total) || 0,
      label: formatMonthLabel(item.month),
    }));
}

/**
 * Formats a numeric value using the selected currency symbol.
 * @param {number} amount
 * @param {string} currencySymbol
 * @returns {string}
 */
export function formatCurrency(amount, currencySymbol = '₹') {
  const num = Number(amount) || 0;
  const locale = currencySymbol === '₹' ? 'en-IN' : 'en-US';
  const hasDecimals = Math.abs(num % 1) > 0.001;
  const formatted = num.toLocaleString(locale, {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${currencySymbol}${formatted}`;
}

/**
 * Groups expenses by trimmed case-insensitive name for pie chart distribution.
 * Merges tail slices beyond `maxSlices` into "Other" to keep the chart readable.
 * @param {Array<{name: string, value: number}>} expenses
 * @param {number} maxSlices
 */
export function buildExpenseDistribution(expenses, maxSlices = 6) {
  if (!Array.isArray(expenses) || expenses.length === 0) return [];

  const totalsByName = new Map();
  for (const item of expenses) {
    const rawName = (item.name || 'Unnamed').trim();
    const key = rawName.toLowerCase();
    const existing = totalsByName.get(key);
    const val = Number(item.value) || 0;
    if (existing) {
      existing.value += val;
      existing.count += 1;
    } else {
      totalsByName.set(key, { name: rawName, value: val, count: 1 });
    }
  }

  const sorted = Array.from(totalsByName.values()).sort((a, b) => b.value - a.value);
  const grandTotal = sorted.reduce((sum, item) => sum + item.value, 0);

  if (sorted.length <= maxSlices) {
    return sorted.map((item) => ({
      ...item,
      percentage: grandTotal > 0 ? (item.value / grandTotal) * 100 : 0,
    }));
  }

  const head = sorted.slice(0, maxSlices - 1);
  const tail = sorted.slice(maxSlices - 1);
  const otherValue = tail.reduce((sum, item) => sum + item.value, 0);
  const otherCount = tail.reduce((sum, item) => sum + item.count, 0);

  const combined = [
    ...head,
    { name: 'Other', value: otherValue, count: otherCount },
  ];

  return combined.map((item) => ({
    ...item,
    percentage: grandTotal > 0 ? (item.value / grandTotal) * 100 : 0,
  }));
}

/**
 * Sorts expenses by date descending (latest first).
 * @param {Array<{id: string, name: string, value: number, date: string}>} expenses
 */
export function sortExpensesByDateDesc(expenses) {
  if (!Array.isArray(expenses)) return [];
  return [...expenses].sort((a, b) => {
    const da = parseBackendDate(a.date)?.getTime() ?? 0;
    const db = parseBackendDate(b.date)?.getTime() ?? 0;
    return db - da;
  });
}
