import api from "./api";

export const getPublicSettings = async () => {
  const { data } = await api.get("/settings/public");
  return data.data.settings;
};

export const getAdminSettings = async () => {
  const { data } = await api.get("/admin/settings");
  return data.data.settings;
};

export const updateAdminSettings = async (payload) => {
  const { data } = await api.patch("/admin/settings", payload);
  return data.data.settings;
};

export const uploadCompanyLogo = async (formData) => {
  const { data } = await api.post("/admin/settings/logo", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data.settings;
};
