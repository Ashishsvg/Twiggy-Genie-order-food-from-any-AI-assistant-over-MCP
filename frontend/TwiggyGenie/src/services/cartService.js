import api from "./api";

export const getCart = async () => {
  const response = await api.get("/api/cart");
  return response.data;
};

export const addToCart = async (item) => {
  const response = await api.post("/api/cart/items", item);
  return response.data;
};

export const removeFromCart = async (dishId) => {
  const response = await api.delete(
    `/api/cart/items/${encodeURIComponent(dishId)}`,
  );

  return response.data;
};

export const clearCart = async () => {
  const response = await api.delete("/api/cart");
  return response.data;
};
