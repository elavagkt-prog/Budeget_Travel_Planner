
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

// Only these API origins are allowed.
const ALLOWED_API_ORIGINS = [
  "http://localhost:5000",
];

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Check every request before sending it.
api.interceptors.request.use(
  (config) => {
    const requestUrl = new URL(
      config.url || "",
      config.baseURL || API_BASE_URL
    );

    if (!ALLOWED_API_ORIGINS.includes(requestUrl.origin)) {
      return Promise.reject(
        new Error("API request blocked: domain is not allowed.")
      );
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
