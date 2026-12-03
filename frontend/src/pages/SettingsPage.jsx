import { CheckCircle2, RefreshCw, RotateCcw, Server } from 'lucide-react';
import { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { API_BASE_URL, fetchMonthlySummary, getApiErrorMessage } from '../services/api';

const API_ENDPOINTS = [
  { method: 'GET', path: '/api/expenses', purpose: 'Fetch all expenses' },
  { method: 'GET', path: '/api/expenses/<id>', purpose: 'Fetch single expense' },
  { method: 'POST', path: '/api/expenses', purpose: 'Create expense' },
  { method: 'PUT', path: '/api/expenses/<id>', purpose: 'Update expense' },
  { method: 'DELETE', path: '/api/expenses/<id>', purpose: 'Delete expense' },
  { method: 'GET', path: '/api/expenses/summary/monthly', purpose: 'Monthly spending summary' },
];

export default function SettingsPage({ onNotify, onConnectionVerified }) {
  const { settings, updateSettings, resetSettings } = useSettings();
  const [budgetInput, setBudgetInput] = useState(String(settings.monthlyBudget || 0));
  const [testingApi, setTestingApi] = useState(false);
  const [apiStatus, setApiStatus] = useState(null);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    const parsedBudget = Math.max(0, Number(budgetInput) || 0);
    updateSettings({ monthlyBudget: parsedBudget });
    onNotify?.('Display preferences saved.');
  };

  const handleReset = () => {
    resetSettings();
    setBudgetInput('30000');
    onNotify?.('Preferences restored to defaults.');
  };

  const handleTestConnection = async () => {
    setTestingApi(true);
    setApiStatus(null);
    try {
      const summary = await fetchMonthlySummary();
      setApiStatus({
        ok: true,
        message: `Connected to Flask API (${summary.length} monthly summary entries returned).`,
      });
      onConnectionVerified?.();
    } catch (err) {
      setApiStatus({
        ok: false,
        message: getApiErrorMessage(err),
      });
    } finally {
      setTestingApi(false);
    }
  };

  return (
    <div className="settings-grid">
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Display Preferences</h2>
            <p className="card-subtitle">Customize formatting and monthly budget indicator</p>
          </div>
        </div>

        <form className="card-body" onSubmit={handleSavePreferences} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="setting-row">
            <label htmlFor="currency-select" className="form-label">
              Currency Symbol
            </label>
            <select
              id="currency-select"
              className="select"
              value={settings.currencySymbol}
              onChange={(e) => updateSettings({ currencySymbol: e.target.value })}
            >
              <option value="₹">INR (₹)</option>
              <option value="$">USD ($)</option>
              <option value="€">EUR (€)</option>
              <option value="£">GBP (£)</option>
            </select>
          </div>

          <div className="setting-row">
            <label htmlFor="date-format-select" className="form-label">
              Date Display Format
            </label>
            <select
              id="date-format-select"
              className="select"
              value={settings.dateFormat}
              onChange={(e) => updateSettings({ dateFormat: e.target.value })}
            >
              <option value="medium">Readable (03 Dec 2026)</option>
              <option value="numeric">Backend Format (03-12-2026)</option>
            </select>
          </div>

          <div className="setting-row">
            <label htmlFor="monthly-budget-input" className="form-label">
              Monthly Budget Target ({settings.currencySymbol})
            </label>
            <input
              id="monthly-budget-input"
              type="number"
              min="0"
              step="100"
              className="input"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
            />
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
              Used to display monthly budget utilization on the Overview dashboard. Set 0 to hide.
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '4px' }}>
            <button type="submit" className="btn btn-primary">
              <CheckCircle2 size={15} />
              <span>Save Preferences</span>
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              <RotateCcw size={15} />
              <span>Reset Defaults</span>
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Backend Integration</h2>
            <p className="card-subtitle">Connected Flask REST API configuration</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleTestConnection}
            disabled={testingApi}
          >
            <RefreshCw size={14} className={testingApi ? 'spin' : ''} />
            <span>Test API</span>
          </button>
        </div>

        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="endpoint-item">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Server size={15} color="var(--color-primary)" />
              <span style={{ fontWeight: 600 }}>Base URL</span>
            </div>
            <span className="code-inline">{API_BASE_URL}</span>
          </div>

          {apiStatus && (
            <div
              className="form-alert"
              style={
                apiStatus.ok
                  ? {
                      backgroundColor: 'var(--color-primary-soft)',
                      borderColor: 'var(--color-primary-soft-border)',
                      color: 'var(--color-primary)',
                    }
                  : undefined
              }
            >
              <span>{apiStatus.message}</span>
            </div>
          )}

          <div className="endpoint-list">
            {API_ENDPOINTS.map((ep) => (
              <div key={`${ep.method}-${ep.path}`} className="endpoint-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <span className="method-badge">{ep.method}</span>
                  <span className="code-inline">{ep.path}</span>
                </div>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  {ep.purpose}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
