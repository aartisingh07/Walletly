import axios from 'axios';

export const API_BASE_URL = 'http://127.0.0.1:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Extracts a human-readable error message from an Axios error response.
 * @param {unknown} error
 * @returns {string}
 */
export function getApiErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (error.code === 'ERR_NETWORK' || !error.response) {
      return 'Unable to connect to the Flask server at http://127.0.0.1:5000. Please make sure the backend is running.';
    }
    return `Request failed with status ${error.response.status}.`;
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
}

/**
 * Fetches all expenses from GET /api/expenses.
 * @returns {Promise<Array<{id: string, name: string, value: number, date: string}>>}
 */
export async function fetchExpenses() {
  const response = await apiClient.get('/api/expenses');
  return Array.isArray(response.data) ? response.data : [];
}

/**
 * Fetches a single expense by ID from GET /api/expenses/<expense_id>.
 * @param {string} expenseId
 * @returns {Promise<{id: string, name: string, value: number, date: string}>}
 */
export async function fetchExpenseById(expenseId) {
  const response = await apiClient.get(`/api/expenses/${encodeURIComponent(expenseId)}`);
  return response.data;
}

/**
 * Creates a new expense via POST /api/expenses.
 * Sends only { name, value, date } as required by the backend.
 * @param {{ name: string, value: number, date: string }} expenseData
 */
export async function createExpense({ name, value, date }) {
  const response = await apiClient.post('/api/expenses', {
    name,
    value,
    date,
  });
  return response.data;
}

/**
 * Updates an existing expense via PUT /api/expenses/<expense_id>.
 * Sends only { name, value, date } as required by the backend.
 * @param {string} expenseId
 * @param {{ name: string, value: number, date: string }} expenseData
 */
export async function updateExpense(expenseId, { name, value, date }) {
  const response = await apiClient.put(`/api/expenses/${encodeURIComponent(expenseId)}`, {
    name,
    value,
    date,
  });
  return response.data;
}

/**
 * Deletes an expense via DELETE /api/expenses/<expense_id>.
 * @param {string} expenseId
 */
export async function deleteExpense(expenseId) {
  const response = await apiClient.delete(`/api/expenses/${encodeURIComponent(expenseId)}`);
  return response.data;
}

/**
 * Fetches monthly spending summary from GET /api/expenses/summary/monthly.
 * @returns {Promise<Array<{month: string, total: number}>>}
 */
export async function fetchMonthlySummary() {
  const response = await apiClient.get('/api/expenses/summary/monthly');
  return Array.isArray(response.data?.monthly_summary)
    ? response.data.monthly_summary
    : [];
}

export default apiClient;
