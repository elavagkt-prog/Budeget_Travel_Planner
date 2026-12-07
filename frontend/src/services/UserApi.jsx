
import api from "./api";

// GET - Get all users
export const getUsers = async () => {
  const response = await api.get("/api/users");
  return response.data;
};

// GET - Get user by ID
export const getUserById = async (id) => {
  const response = await api.get(`/api/users/${id}`);
  return response.data;
};

// POST - Create a new user
export const createUser = async (userData) => {
  const response = await api.post("/api/users", userData);
  return response.data;
};

// PUT - Update user
export const updateUser = async (id, userData) => {
  const response = await api.put(`/api/users/${id}`, userData);
  return response.data;
};

// DELETE - Delete user
export const deleteUser = async (id) => {
  const response = await api.delete(`/api/users/${id}`);
  return response.data;
};
