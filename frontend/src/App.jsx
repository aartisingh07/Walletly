import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import ExpenseFormModal from './components/ExpenseFormModal';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import { useExpenses } from './hooks/useExpenses';
import AllExpensesPage from './pages/AllExpensesPage';
import AnalyticsPage from './pages/AnalyticsPage';
import OverviewPage from './pages/OverviewPage';
import SettingsPage from './pages/SettingsPage';

const ROUTE_META = {
  '/': {
    title: 'Overview',
    subtitle: 'Monitor your spending summary, monthly trends, and recent transactions',
  },
  '/expenses': {
    title: 'All Expenses',
    subtitle: 'Search, filter, edit, and manage every recorded transaction',
  },
  '/analytics': {
    title: 'Analytics',
    subtitle: 'Monthly comparisons, spending trends, and category breakdowns',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Configure display preferences and verify backend API connectivity',
  },
};

export default function App() {
  const location = useLocation();
  const {
    expenses,
    monthlySummary,
    metrics,
    loading,
    refreshing,
    mutating,
    error,
    lastSyncedAt,
    refresh,
    silentRefresh,
    addExpenseItem,
    editExpenseItem,
    removeExpenseItem,
    getSingleExpense,
  } = useExpenses();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formModal, setFormModal] = useState({ open: false, mode: 'add', expense: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const openAddModal = () => {
    setFormModal({ open: true, mode: 'add', expense: null });
  };

  const openEditModal = (expense) => {
    setFormModal({ open: true, mode: 'edit', expense });
  };

  const closeFormModal = () => {
    if (mutating) return;
    setFormModal({ open: false, mode: 'add', expense: null });
  };

  const handleFormSubmit = async (payload) => {
    if (formModal.mode === 'edit' && formModal.expense) {
      await editExpenseItem(formModal.expense.id, payload);
      setFormModal({ open: false, mode: 'add', expense: null });
      showToast('Expense updated successfully.');
    } else {
      await addExpenseItem(payload);
      setFormModal({ open: false, mode: 'add', expense: null });
      showToast('Expense added successfully.');
    }
  };

  const handleDeleteConfirm = async (expenseId) => {
    await removeExpenseItem(expenseId);
    setDeleteTarget(null);
    showToast('Expense deleted successfully.');
  };

  const pageMeta = ROUTE_META[location.pathname] || ROUTE_META['/'];

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isConnected={!error}
        lastSyncedAt={lastSyncedAt}
      />

      <div className="main-wrapper">
        <Header
          title={pageMeta.title}
          subtitle={pageMeta.subtitle}
          onOpenMenu={() => setSidebarOpen(true)}
          onAddExpense={openAddModal}
          onRefresh={silentRefresh}
          refreshing={refreshing}
        />

        <main className="page-content">
          <Routes>
            <Route
              path="/"
              element={
                <OverviewPage
                  metrics={metrics}
                  monthlySummary={monthlySummary}
                  loading={loading}
                  error={error}
                  onRetry={refresh}
                  onAddExpense={openAddModal}
                  onEditExpense={openEditModal}
                  onDeleteExpense={setDeleteTarget}
                />
              }
            />
            <Route
              path="/expenses"
              element={
                <AllExpensesPage
                  expenses={expenses}
                  monthlySummary={monthlySummary}
                  loading={loading}
                  error={error}
                  onRetry={refresh}
                  onAddExpense={openAddModal}
                  onEditExpense={openEditModal}
                  onDeleteExpense={setDeleteTarget}
                />
              }
            />
            <Route
              path="/analytics"
              element={
                <AnalyticsPage
                  expenses={expenses}
                  monthlySummary={monthlySummary}
                  metrics={metrics}
                  loading={loading}
                  error={error}
                  onRetry={refresh}
                />
              }
            />
            <Route
              path="/settings"
              element={
                <SettingsPage
                  onNotify={(msg) => showToast(msg, 'success')}
                  onConnectionVerified={silentRefresh}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {formModal.open && (
        <ExpenseFormModal
          key={`${formModal.mode}-${formModal.expense?.id || 'new'}`}
          mode={formModal.mode}
          initialExpense={formModal.expense}
          fetchSingleExpense={getSingleExpense}
          onClose={closeFormModal}
          onSubmit={handleFormSubmit}
          submitting={mutating}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          key={deleteTarget.id}
          expense={deleteTarget}
          onClose={() => !mutating && setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
          deleting={mutating}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
}
