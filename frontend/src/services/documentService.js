import api from "./api";

export const getDocumentRequirements = async (transactionType, categoryId) => {
  const params = {};
  if (transactionType) params.transactionType = transactionType;
  if (categoryId) params.categoryId = categoryId;
  const { data } = await api.get("/documents/requirements", {
    params: Object.keys(params).length > 0 ? params : undefined,
  });
  return data.data.requirements;
};

export const uploadDocument = async (formData) => {
  const { data } = await api.post("/documents/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data.document;
};

export const getMyDocuments = async () => {
  const { data } = await api.get("/documents/my");
  return data.data.documents;
};

export const fetchPrivateDocumentBlob = async (id) => {
  const response = await api.get(`/documents/${id}/access`, {
    responseType: "blob",
  });
  return response.data;
};

export const resubmitDocument = async (id, formData) => {
  const { data } = await api.patch(`/documents/${id}/resubmit`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data.document;
};

export const getAdminDocuments = async (params = {}) => {
  const { data } = await api.get("/admin/documents", { params });
  return data.data;
};

export const verifyDocument = async (id, payload) => {
  const { data } = await api.patch(`/admin/documents/${id}/verify`, payload);
  return data.data.document;
};

export const upsertRequirement = async (id, payload) => {
  const url = id
    ? `/admin/documents/requirements/${id}`
    : "/admin/documents/requirements";
  const method = id ? "patch" : "post";
  const { data } = await api[method](url, payload);
  return data.data.requirement;
};

export const deleteRequirement = async (id) => {
  const { data } = await api.delete(`/admin/documents/requirements/${id}`);
  return data;
};
