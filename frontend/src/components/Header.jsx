import { Menu, Plus, RefreshCw } from 'lucide-react';

export default function Header({
  title,
  subtitle,
  onOpenMenu,
  onAddExpense,
  onRefresh,
  refreshing,
}) {
  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div className="header-title-group">
          <h1 className="header-title">{title}</h1>
          {subtitle && <p className="header-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onRefresh}
          disabled={refreshing}
          title="Refresh data from Flask API"
        >
          <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
          <span className="btn-label-desktop">Refresh</span>
        </button>
        <button type="button" className="btn btn-primary" onClick={onAddExpense}>
          <Plus size={16} />
          <span>Add Expense</span>
        </button>
      </div>
    </header>
  );
}
