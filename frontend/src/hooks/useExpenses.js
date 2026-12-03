import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createExpense,
  deleteExpense,
  fetchExpenseById,
  fetchExpenses,
  fetchMonthlySummary,
  getApiErrorMessage,
  updateExpense,
} from '../services/api';
import {
  buildExpenseDistribution,
  getCurrentMonthKey,
  normalizeMonthlySummary,
  sortExpensesByDateDesc,
} from '../utils/formatters';

/**
 * Manages expense state, monthly summary, derived metrics, and CRUD mutations
 * synced directly with the Flask REST API.
 */
export function useExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const [expensesData, summaryData] = await Promise.all([
        fetchExpenses(),
        fetchMonthlySummary(),
      ]);
      setExpenses(expensesData);
      setMonthlySummary(normalizeMonthlySummary(summaryData));
      setLastSyncedAt(new Date());
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([fetchExpenses(), fetchMonthlySummary()])
      .then(([expensesData, summaryData]) => {
        if (!active) return;
        setExpenses(expensesData);
        setMonthlySummary(normalizeMonthlySummary(summaryData));
        setLastSyncedAt(new Date());
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const addExpenseItem = useCallback(
    async (payload) => {
      setMutating(true);
      try {
        const result = await createExpense(payload);
        await loadData({ silent: true });
        return result;
      } finally {
        setMutating(false);
      }
    },
    [loadData]
  );

  const editExpenseItem = useCallback(
    async (id, payload) => {
      setMutating(true);
      try {
        const result = await updateExpense(id, payload);
        await loadData({ silent: true });
        return result;
      } finally {
        setMutating(false);
      }
    },
    [loadData]
  );

  const removeExpenseItem = useCallback(
    async (id) => {
      setMutating(true);
      try {
        const result = await deleteExpense(id);
        await loadData({ silent: true });
        return result;
      } finally {
        setMutating(false);
      }
    },
    [loadData]
  );

  const getSingleExpense = useCallback(async (id) => {
    return fetchExpenseById(id);
  }, []);

  const metrics = useMemo(() => {
    const totalExpenses = expenses.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
    const transactionCount = expenses.length;
    const averageExpense = transactionCount > 0 ? totalExpenses / transactionCount : 0;

    const currentMonthKey = getCurrentMonthKey();
    const currentMonthEntry = monthlySummary.find((m) => m.month === currentMonthKey);
    const currentMonthSpending = currentMonthEntry ? currentMonthEntry.total : 0;

    const sortedExpenses = sortExpensesByDateDesc(expenses);
    const distribution = buildExpenseDistribution(expenses);

    return {
      totalExpenses,
      currentMonthSpending,
      currentMonthKey,
      transactionCount,
      averageExpense,
      sortedExpenses,
      distribution,
    };
  }, [expenses, monthlySummary]);

  return {
    expenses,
    monthlySummary,
    metrics,
    loading,
    refreshing,
    mutating,
    error,
    lastSyncedAt,
    refresh: () => loadData({ silent: false }),
    silentRefresh: () => loadData({ silent: true }),
    addExpenseItem,
    editExpenseItem,
    removeExpenseItem,
    getSingleExpense,
  };
}
