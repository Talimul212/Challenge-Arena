import axios from "axios";
import { store } from "./app/store";
import { logout } from "./features/auth/authSlice";
import { vercel } from "./helpers/api";

const BASE_URL = `${vercel}/api/v1`;

export const publicRequest = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

export const userRequest = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

export const formDataRequest = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  // Add custom headers for file uploads
  headers: {
    "Content-Type": "multipart/form-data",
  },
});

// Send the login token with every request, and log out when it is not accepted.
[publicRequest, userRequest, formDataRequest].forEach((client) => {
  client.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      // Loading data is safe to repeat: try once more if the server was asleep.
      const { config, response } = error;
      const isDown = !response || response.status >= 502;
      if (config?.method === "get" && isDown && !config.retried) {
        return client({ ...config, retried: true });
      }
      const isLogin = error.config?.url?.startsWith("/auth/login");
      if (error.response?.status === 401 && !isLogin) {
        localStorage.removeItem("token");
        store.dispatch(logout());
      }
      return Promise.reject(error);
    }
  );
});
