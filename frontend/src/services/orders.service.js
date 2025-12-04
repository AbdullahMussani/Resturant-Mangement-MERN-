import api from "./api";

// Kitchen: get current non-completed orders
export async function getActiveOrders() {
  const { data } = await api.get("/api/bills?active=true");
  return data.data || [];
}

// Kitchen: set order status (Pending -> Preparing -> Completed)
export async function setOrderStatus(orderId, status) {
  const { data } = await api.patch(`/api/bills/${orderId}/status`, { status });
  // -> { success:true, orderId, status }
  return data;
}
