
import api from "./api";

export const cancelOrder = async (orderId, reason) => {
  const response = await api.patch(`/returns/cancel/${orderId}`, {
    reason,
  });
  return response.data;
};

export const requestReturn = async (orderId, reason) => {
  const response = await api.post(`/returns/request/${orderId}`, {
    reason,
  });
  return response.data;
};

export const updateReturnRequest = async (orderId, action) => {
  const response = await api.patch(`/returns/admin/${orderId}`, {
    action,
  });
  return response.data;
};

export const updateRefundStatus = async (
  orderId,
  refundStatus,
  refundId
) => {
  const response = await api.patch(`/returns/admin/${orderId}/refund`, {
    refundStatus,
    refundId,
  });
  return response.data;
};

