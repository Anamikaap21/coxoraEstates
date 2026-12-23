import api from "./api";

export const createSellRequest = async (formData) => {
  const { data } = await api.post("/sell-requests", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data.sellRequest;
};

export const getMySellRequests = async (params = {}) => {
  const { data } = await api.get("/sell-requests/my", { params });
  return data.data;
};

export const getMySellRequestById = async (id) => {
  const { data } = await api.get(`/sell-requests/my/${id}`);
  return data.data;
};

export const getAdminSellRequests = async (params = {}) => {
  const { data } = await api.get("/admin/sell-requests", { params });
  return data.data;
};

export const getAdminSellRequestById = async (id) => {
  const { data } = await api.get(`/admin/sell-requests/${id}`);
  return data.data;
};

export const updateSellRequestStatus = async (id, payload) => {
  const { data } = await api.patch(`/admin/sell-requests/${id}/status`, payload);
  return data.data.sellRequest;
};

export const convertSellRequest = async (id) => {
  const { data } = await api.post(`/admin/sell-requests/${id}/convert`);
  return data.data;
};
