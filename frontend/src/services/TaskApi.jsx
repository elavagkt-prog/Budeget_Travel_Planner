
import api from "./api";

// GET - Get all tasks
export const getTasks = async () => {
  const response = await api.get("/api/tasks");
  return response.data;
};

// GET - Get task by ID
export const getTaskById = async (id) => {
  const response = await api.get(`/api/tasks/${id}`);
  return response.data;
};

// POST - Create task
export const createTask = async (taskData) => {
  const response = await api.post("/api/tasks", taskData);
  return response.data;
};

// PUT - Update task
export const updateTask = async (id, taskData) => {
  const response = await api.put(`/api/tasks/${id}`, taskData);
  return response.data;
};

// DELETE - Delete task
export const deleteTask = async (id) => {
  const response = await api.delete(`/api/tasks/${id}`);
  return response.data;
};

// POST - Upload task attachment
import axios from "axios";

// Other existing API functions-ஐ change panna vendam.

export const uploadTaskAttachment = async (taskId, file) => {
  if (!file) {
    throw new Error("Please select an image");
  }

  const formData = new FormData();
  formData.append("attachment", file);

  const response = await axios.post(
    `http://localhost:5000/api/tasks/${taskId}/attachment`,
    formData
  );


  return response.data;
};
export const summarizeTask = async (taskId) => {
  try {
    const response = await api.post(
      `/api/ai/summarize-task/${taskId}`
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "AI summarization failed"
    );
  }
};