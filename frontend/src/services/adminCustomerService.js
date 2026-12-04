
import api from "./api";

export const getCustomers = async (params = {}) => {
  const response = await api.get("/admin/customers", { params });
  return response.data.data;
};

export const getCustomerDetails = async (customerId) => {
  const response = await api.get(`/admin/customers/${customerId}`);
  return response.data.data;
};

