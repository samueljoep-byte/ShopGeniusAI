
import api from "./api";

const recentlyViewedService = {
  getAll: async () => {
    const response = await api.get("/recently-viewed");
    return response.data;
  },

  add: async (productId) => {
    const response = await api.post("/recently-viewed", {
      productId,
    });
    return response.data;
  },

  clear: async () => {
    const response = await api.delete("/recently-viewed");
    return response.data;
  },
};

export default recentlyViewedService;

