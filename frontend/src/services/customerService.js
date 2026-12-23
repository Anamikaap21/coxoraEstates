import api from "./api";

export const updateProfile = async (payload) => {
  const { data } = await api.patch("/users/profile", payload, {
    portal: "customer",
  });
  return data.data.user;
};

export const updateAdminProfile = async (payload) => {
  const { data } = await api.patch("/admin/profile", payload, {
    portal: "admin",
  });
  return data.data.user;
};

export const getAdminCustomers = async (params = {}) => {
  const { data } = await api.get("/admin/customers", { params });
  return data.data;
};

export const getAdminCustomerById = async (id) => {
  const { data } = await api.get(`/admin/customers/${id}`);
  return data.data;
};

export const updateCustomerStatus = async (id, isActive) => {
  const { data } = await api.patch(`/admin/customers/${id}/status`, { isActive });
  return data.data.user;
};

export const getAdmins = async () => {
  const { data } = await api.get("/admin/admins");
  return data.data.admins;
};

export const createAdmin = async (payload) => {
  const { data } = await api.post("/admin/admins", payload);
  return data.data.admin;
};

export const toggleAdminStatus = async (id, isActive) => {
  const { data } = await api.patch(`/admin/admins/${id}/status`, { isActive });
  return data.data.admin;
};
