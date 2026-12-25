import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Test Django Backend Connection
export const testBackendConnection = async () => {
  try {
    const response = await api.get("/");
    return response.data;
  } catch (error) {
    console.error("Backend Connection Failed:", error);
    throw error;
  }
};

export default api;