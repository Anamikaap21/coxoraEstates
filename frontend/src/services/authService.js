import api, { setAccessToken, setAdminAccessToken } from "./api";

export const register = async (payload) => {
  const { data } = await api.post("/auth/register", payload, {
    portal: "customer",
  });
  if (data.data?.accessToken) setAccessToken(data.data.accessToken);
  return data.data;
};

export const login = async (payload) => {
  const { data } = await api.post("/auth/login", payload, {
    portal: "customer",
  });
  if (data.data?.accessToken) setAccessToken(data.data.accessToken);
  return data.data;
};

export const adminLogin = async (payload) => {
  const { data } = await api.post("/auth/admin/login", payload, {
    portal: "admin",
  });
  if (data.data?.accessToken) setAdminAccessToken(data.data.accessToken);
  return data.data;
};

export const logout = async () => {
  try {
    await api.post("/auth/logout", undefined, { portal: "customer" });
  } finally {
    setAccessToken(null);
  }
};

export const adminLogout = async () => {
  try {
    await api.post("/auth/admin/logout", undefined, { portal: "admin" });
  } finally {
    setAdminAccessToken(null);
  }
};

export const getMe = async () => {
  const { data } = await api.get("/auth/me", { portal: "customer" });
  return data.data.user;
};

export const getAdminMe = async () => {
  const { data } = await api.get("/auth/admin/me", { portal: "admin" });
  return data.data.user;
};

export const forgotPassword = async (email) => {
  const { data } = await api.post("/auth/forgot-password", { email });
  return data;
};

export const resetPassword = async (payload) => {
  const { data } = await api.post("/auth/reset-password", payload);
  return data;
};

export const verifyEmail = async (token) => {
  const { data } = await api.post("/auth/verify-email", { token });
  return data;
};

export const resendVerification = async (email) => {
  const { data } = await api.post("/auth/resend-verification", { email });
  return data;
};

export const changePassword = async (payload) => {
  const { data } = await api.patch("/auth/change-password", payload, {
    portal: "customer",
  });
  if (data.data?.accessToken) setAccessToken(data.data.accessToken);
  return data;
};

export const changeAdminPassword = async (payload) => {
  const { data } = await api.patch("/auth/admin/change-password", payload, {
    portal: "admin",
  });
  if (data.data?.accessToken) setAdminAccessToken(data.data.accessToken);
  return data;
};
