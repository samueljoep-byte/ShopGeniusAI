
import api from "./api";

const adminOrderService = {
  getAllOrders: async (params = {}) => {
    const response = await api.get("/admin/orders", { params });
    return response.data;
  },

  getOrderById: async (id) => {
    const response = await api.get(`/admin/orders/${id}`);
    return response.data;
  },

  updateOrderStatus: async (id, orderStatus) => {
    const response = await api.patch(
      `/admin/orders/${id}/status`,
      { orderStatus }
    );
    return response.data;
  },
};

export default adminOrderService;

