
import api from "./api";

// GET - Get all expenses
export const getExpenses = async (tripId) => {
  const response = await api.get(
    tripId ? `/api/expenses?trip=${tripId}` : "/api/expenses"
  );
  return response.data;
};

// GET - Get expense by ID
export const getExpenseById = async (id) => {
  const response = await api.get(`/api/expenses/${id}`);
  return response.data;
};

// POST - Create expense
export const createExpense = async (expenseData) => {
  const response = await api.post("/api/expenses", expenseData);
  return response.data;
};

// PUT - Update expense
export const updateExpense = async (id, expenseData) => {
  const response = await api.put(`/api/expenses/${id}`, expenseData);
  return response.data;
};

// DELETE - Delete expense
export const deleteExpense = async (id) => {
  const response = await api.delete(`/api/expenses/${id}`);
  return response.data;
};
