import api from "./api";

export const getAdminRentals = async (params = {}) => {
  const { data } = await api.get("/admin/rentals", { params });
  return data.data;
};

export const releaseRental = async (id, payload) => {
  const { data } = await api.patch(`/admin/rentals/${id}/release`, payload);
  return data.data.rental;
};
