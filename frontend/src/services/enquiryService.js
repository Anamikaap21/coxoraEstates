import api from "./api";

export const createEnquiry = async (payload) => {
  const { data } = await api.post("/enquiries", payload);
  return data.data;
};

export const getAdminEnquiries = async (params = {}) => {
  const { data } = await api.get("/admin/enquiries", { params });
  return data.data;
};

export const getAdminEnquiryById = async (id) => {
  const { data } = await api.get(`/admin/enquiries/${id}`);
  return data.data.enquiry;
};

export const updateEnquiryStatus = async (id, payload) => {
  const { data } = await api.patch(`/admin/enquiries/${id}/status`, payload);
  return data.data.enquiry;
};

export const addEnquiryFollowUp = async (id, payload) => {
  const { data } = await api.post(`/admin/enquiries/${id}/follow-ups`, payload);
  return data.data.enquiry;
};
