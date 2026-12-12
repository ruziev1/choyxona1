// Backend bilan ishlash uchun barcha so'rovlar shu faylda
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Umumiy fetch funksiyasi: JSON yuboradi, xato bo'lsa backend xabarini chiqaradi
async function request(path, options = {}) {
  const res = await fetch(API_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Xatolik yuz berdi');
  }
  return data;
}

// ---- Menyu ----
export const getMenu = (category) =>
  request('/menu' + (category ? `?category=${encodeURIComponent(category)}` : ''));
export const getMenuItem = (id) => request(`/menu/${id}`);
export const createMenuItem = (item) =>
  request('/menu', { method: 'POST', body: JSON.stringify(item) });
export const updateMenuItem = (id, item) =>
  request(`/menu/${id}`, { method: 'PUT', body: JSON.stringify(item) });
export const deleteMenuItem = (id) => request(`/menu/${id}`, { method: 'DELETE' });

// ---- Buyurtmalar ----
export const getOrders = (status) => request('/orders' + (status ? `?status=${status}` : ''));
export const getOrder = (id) => request(`/orders/${id}`);
export const createOrder = (order) =>
  request('/orders', { method: 'POST', body: JSON.stringify(order) });
export const updateOrderStatus = (id, status) =>
  request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
export const deleteOrder = (id) => request(`/orders/${id}`, { method: 'DELETE' });
export const getStats = () => request('/orders/stats');
