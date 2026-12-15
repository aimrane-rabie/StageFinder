import axios from "axios";

const TOKEN_KEY = "stagefinder_token";

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const isCredentialCheck =
      requestUrl.includes("/auth/login") || requestUrl.includes("/auth/password");

    if (error.response?.status === 401 && tokenStorage.get() && !isCredentialCheck) {
      tokenStorage.clear();
      window.dispatchEvent(new Event("stagefinder:unauthorized"));
    }

    return Promise.reject(error);
  },
);

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.code === "ECONNABORTED") {
    return "The request timed out. Please try again.";
  }

  if (!error?.response) {
    return "Unable to reach the server. Check your connection.";
  }

  return fallback;
};

export const getFieldErrors = (error) => {
  const errors = error?.response?.data?.errors;

  if (!Array.isArray(errors)) {
    return {};
  }

  return errors.reduce((result, item) => {
    if (item.field && !result[item.field]) {
      result[item.field] = item.message;
    }
    return result;
  }, {});
};

export const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "" && value !== "all",
    ),
  );

export default api;
