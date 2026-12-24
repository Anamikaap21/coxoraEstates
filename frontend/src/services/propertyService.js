import api from "./api";

export const getPublicProperties = async (params = {}) => {
  const { data } = await api.get("/properties", { params });
  return data.data;
};

export const getFeaturedProperties = async (limit = 6) => {
  const { data } = await api.get("/properties/featured", { params: { limit } });
  return data.data.properties;
};

export const getLatestProperties = async (limit = 6) => {
  const { data } = await api.get("/properties/latest", { params: { limit } });
  return data.data.properties;
};

export const getPropertyBySlug = async (slug) => {
  const { data } = await api.get(`/properties/${slug}`);
  return data.data;
};

export const getAdminProperties = async (params = {}) => {
  const { data } = await api.get("/admin/properties", { params });
  return data.data;
};

export const getAdminPropertyById = async (id) => {
  const { data } = await api.get(`/admin/properties/${id}`);
  return data.data.property;
};

export const createProperty = async (payload) => {
  const { data } = await api.post("/admin/properties", payload);
  return data.data.property;
};

export const updateProperty = async (id, payload) => {
  const { data } = await api.patch(`/admin/properties/${id}`, payload);
  return data.data.property;
};

export const deleteProperty = async (id) => {
  const { data } = await api.delete(`/admin/properties/${id}`);
  return data;
};

export const updatePropertyStatus = async (id, availabilityStatus) => {
  const { data } = await api.patch(`/admin/properties/${id}/status`, {
    availabilityStatus,
  });
  return data.data.property;
};

export const updatePropertyPublish = async (id, publicationStatus) => {
  const { data } = await api.patch(`/admin/properties/${id}/publish`, {
    publicationStatus,
  });
  return data.data.property;
};

export const uploadPropertyImages = async (id, formData, onProgress) => {
  const { data } = await api.post(`/admin/properties/${id}/images`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: onProgress
      ? (evt) => {
          if (evt.total) {
            onProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        }
      : undefined,
  });
  return data.data.property;
};

export const reorderPropertyImages = async (id, payload) => {
  const { data } = await api.patch(`/admin/properties/${id}/images/order`, payload);
  return data.data.property;
};

export const deletePropertyImage = async (propertyId, imageId) => {
  const { data } = await api.delete(`/admin/properties/${propertyId}/images/${imageId}`);
  return data.data.property;
};

export const updatePropertyImageMeta = async (propertyId, imageId, payload) => {
  const { data } = await api.patch(
    `/admin/properties/${propertyId}/images/${imageId}`,
    payload
  );
  return data.data.property;
};

export const replacePropertyImage = async (propertyId, imageId, formData) => {
  const { data } = await api.post(
    `/admin/properties/${propertyId}/images/${imageId}/replace`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data.data.property;
};

export const uploadPropertyFloorPlan = async (propertyId, formData) => {
  const { data } = await api.post(
    `/admin/properties/${propertyId}/floor-plan`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data.data.property;
};

export const deletePropertyFloorPlan = async (propertyId) => {
  const { data } = await api.delete(`/admin/properties/${propertyId}/floor-plan`);
  return data.data.property;
};
