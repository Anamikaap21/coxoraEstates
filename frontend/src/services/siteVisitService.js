import api from "./api";

export const createSiteVisit = async (payload) => {
  const { data } = await api.post("/site-visits", payload);
  return data.data.siteVisit;
};

export const getMySiteVisits = async () => {
  const { data } = await api.get("/site-visits/my");
  return data.data.siteVisits;
};

export const cancelMySiteVisit = async (id) => {
  const { data } = await api.patch(`/site-visits/my/${id}/cancel`);
  return data.data.siteVisit;
};

export const rescheduleMySiteVisit = async (id, payload) => {
  const { data } = await api.patch(`/site-visits/my/${id}/reschedule`, payload);
  return data.data.siteVisit;
};

export const getAdminSiteVisits = async (params = {}) => {
  const { data } = await api.get("/admin/site-visits", { params });
  return data.data;
};

export const updateSiteVisitStatus = async (id, payload) => {
  const { data } = await api.patch(`/admin/site-visits/${id}/status`, payload);
  return data.data.siteVisit;
};
