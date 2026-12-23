import api from "./api";

export const getMyWishlist = async () => {
  const { data } = await api.get("/wishlist");
  return data.data.items;
};

export const toggleWishlist = async (propertyId) => {
  const { data } = await api.post(`/wishlist/${propertyId}`);
  return data.data;
};

export const removeFromWishlist = async (propertyId) => {
  const { data } = await api.delete(`/wishlist/${propertyId}`);
  return data;
};
