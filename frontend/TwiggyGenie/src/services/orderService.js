import api from "./api";

export const previewOrder = async () => {
  const response = await api.post("/api/orders/preview");
  return response.data;
};

export const placeOrder = async (confirmationId) => {
  const response = await api.post("/api/orders", {
    confirmationId,
  });

  return response.data;
};
export const getMyOrders = async () => {
  const response = await api.get("/api/orders");
  return response.data;
};

export const trackOrder = async (orderId) => {
  const response = await api.get(`/api/orders/${orderId}`);
  return response.data;
};

export const cancelOrder = async (orderId) => {
  const response = await api.post(`/api/orders/${orderId}/cancel`);
  return response.data;
};
