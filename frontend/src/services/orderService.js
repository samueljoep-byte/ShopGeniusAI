
import api from "./api";

export async function createOrder(orderData) {
  const response = await api.post("/orders", orderData);
  return response.data;
}

export async function getMyOrders() {
  const response = await api.get("/orders/my-orders");
  return response.data;
}

export async function getOrderById(id) {
  const response = await api.get(`/orders/${id}`);
  return response.data;
}

