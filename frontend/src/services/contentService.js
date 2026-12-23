import api from "./api";

export const getPublicBanners = async () => {
  const { data } = await api.get("/content/banners");
  return data.data.banners;
};

export const getPublicTestimonials = async () => {
  const { data } = await api.get("/content/testimonials");
  return data.data.testimonials;
};

export const getAdminTestimonials = async () => {
  const { data } = await api.get("/admin/content/testimonials");
  return data.data.testimonials;
};

export const createTestimonial = async (payload) => {
  const { data } = await api.post("/admin/content/testimonials", payload);
  return data.data.testimonial;
};

export const updateTestimonial = async (id, payload) => {
  const { data } = await api.patch(`/admin/content/testimonials/${id}`, payload);
  return data.data.testimonial;
};

export const deleteTestimonial = async (id) => {
  const { data } = await api.delete(`/admin/content/testimonials/${id}`);
  return data;
};
