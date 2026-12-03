import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  LayoutDashboard,
  ReceiptText,
  Settings,
  Wallet,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/expenses', label: 'All Expenses', icon: ReceiptText },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose, isConnected, lastSyncedAt }) {
  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark">
              <Wallet size={19} />
            </div>
            <div className="brand-text">
              <span className="brand-title">Verdant Ledger</span>
              <span className="brand-subtitle">Expense Tracker</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Workspace</span>
          {NAV_ITEMS.map((item) => {
            const IconComponent = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <IconComponent size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-status-card">
            <div className="status-row">
              <span className={`status-dot ${isConnected ? '' : 'error'}`} />
              <span>{isConnected ? 'Flask API Connected' : 'API Disconnected'}</span>
            </div>
            <div className="status-meta">
              {lastSyncedAt
                ? `Synced ${lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                : 'Endpoint 127.0.0.1:5000'}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
