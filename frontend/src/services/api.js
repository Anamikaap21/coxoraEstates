import axios from "axios";
import { API_BASE_URL } from "../utils/constants";

let customerAccessTokenMemory = null;
let adminAccessTokenMemory = null;

export const setAccessToken = (token) => {
  customerAccessTokenMemory = token || null;
};

export const getAccessToken = () => customerAccessTokenMemory;

export const setAdminAccessToken = (token) => {
  adminAccessTokenMemory = token || null;
};

export const getAdminAccessToken = () => adminAccessTokenMemory;

const resolveRequestPortal = (config = {}) => {
  if (config.portal === "admin" || config.portal === "customer") {
    return config.portal;
  }
  const url = String(config.url || "");
  if (/(^|\/)(admin|auth\/admin)(\/|$)/.test(url)) {
    return "admin";
  }
  if (
    url.includes("/documents/") &&
    typeof window !== "undefined" &&
    window.location?.pathname?.startsWith("/admin")
  ) {
    return "admin";
  }
  return "customer";
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const portal = resolveRequestPortal(config);
  config._portal = portal;
  config.headers["X-Portal"] = portal;

  const token =
    portal === "admin" ? adminAccessTokenMemory : customerAccessTokenMemory;
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const refreshStates = {
  customer: { isRefreshing: false, failedQueue: [] },
  admin: { isRefreshing: false, failedQueue: [] },
};

const processQueue = (portal, error, token = null) => {
  const state = refreshStates[portal];
  state.failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  state.failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    const skipRefreshPaths = [
      "/auth/login",
      "/auth/admin/login",
      "/auth/register",
      "/auth/refresh",
      "/auth/admin/refresh",
    ];

    const isSkipped = skipRefreshPaths.some((p) =>
      originalRequest?.url?.includes(p)
    );

    if (status === 401 && !originalRequest?._retry && !isSkipped) {
      const portal =
        originalRequest?._portal || resolveRequestPortal(originalRequest);
      const state = refreshStates[portal] || refreshStates.customer;

      if (state.isRefreshing) {
        return new Promise((resolve, reject) => {
          state.failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (token) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      state.isRefreshing = true;

      try {
        const refreshPath =
          portal === "admin" ? "/auth/admin/refresh" : "/auth/refresh";
        const res = await api.post(refreshPath, undefined, { portal });
        const newToken = res.data?.data?.accessToken || null;
        if (portal === "admin") {
          setAdminAccessToken(newToken);
        } else {
          setAccessToken(newToken);
        }
        processQueue(portal, null, newToken);
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return api(originalRequest);
      } catch (refreshError) {
        if (portal === "admin") {
          setAdminAccessToken(null);
          processQueue(portal, refreshError, null);
          window.dispatchEvent(new CustomEvent("coxora:admin-session-expired"));
        } else {
          setAccessToken(null);
          processQueue(portal, refreshError, null);
          window.dispatchEvent(new CustomEvent("coxora:session-expired"));
        }
        return Promise.reject(refreshError);
      } finally {
        state.isRefreshing = false;
      }
    }

    const normalized = new Error(
      error.response?.data?.message ||
        error.message ||
        "An unexpected network error occurred."
    );
    normalized.status = status;
    normalized.errors = error.response?.data?.errors || [];
    normalized.original = error;
    return Promise.reject(normalized);
  }
);

export default api;
