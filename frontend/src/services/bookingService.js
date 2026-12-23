import api from "./api";

export const createBooking = async (payload, onUploadProgress) => {
  const isMultipart = typeof FormData !== "undefined" && payload instanceof FormData;
  const { data } = await api.post("/bookings", payload, {
    headers: isMultipart ? { "Content-Type": "multipart/form-data" } : undefined,
    onUploadProgress,
  });
  return data.data.booking;
};

export const getMyBookings = async (params = {}) => {
  const { data } = await api.get("/bookings/my", { params });
  return data.data;
};

export const getMyBookingById = async (id) => {
  const { data } = await api.get(`/bookings/my/${id}`);
  return data.data;
};

export const cancelBooking = async (id, reason) => {
  const { data } = await api.patch(`/bookings/${id}/cancel`, { reason });
  return data.data.booking;
};

export const getAdminBookings = async (params = {}) => {
  const { data } = await api.get("/admin/bookings", { params });
  return data.data;
};

export const getAdminBookingById = async (id) => {
  const { data } = await api.get(`/admin/bookings/${id}`);
  return data.data;
};

export const updateBookingStatus = async (id, payload) => {
  const { data } = await api.patch(`/admin/bookings/${id}/status`, payload);
  return data.data.booking;
};

export const recordPayment = async (id, payload) => {
  const { data } = await api.post(`/admin/bookings/${id}/payments`, payload);
  return data.data.payment;
};
