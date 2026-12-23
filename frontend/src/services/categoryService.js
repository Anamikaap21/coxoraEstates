import api from "./api";

export const getPublicCategories = async () => {
  const { data } = await api.get("/categories");
  return data.data.categories;
};

export const getAdminCategories = async () => {
  const { data } = await api.get("/admin/categories");
  return data.data.categories;
};

export const createCategory = async (formData) => {
  const { data } = await api.post("/admin/categories", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data.category;
};

export const updateCategory = async (id, formData) => {
  const { data } = await api.patch(`/admin/categories/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data.category;
};

export const deleteCategory = async (id) => {
  const { data } = await api.delete(`/admin/categories/${id}`);
  return data;
};
