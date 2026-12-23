import api from "./api";

export const getAdminDashboard = async () => {
  const { data } = await api.get("/admin/dashboard");
  return data.data;
};

export const getCustomerDashboard = async () => {
  const { data } = await api.get("/customer/dashboard");
  return data.data;
};

export const getPublicStats = async () => {
  const { data } = await api.get("/dashboard/public-stats");
  return data.data.stats;
};
