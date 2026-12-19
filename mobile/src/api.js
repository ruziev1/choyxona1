// Backend bilan ishlash — web dagi api.js bilan bir xil mantiq
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

// Umumiy so'rov funksiyasi: xato bo'lsa backend xabarini chiqaradi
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

// Har bir endpoint uchun bitta funksiya
export const getMenu = () => request('/menu');
export const getOrders = () => request('/orders');
export const getOrder = (id) => request(`/orders/${id}`);
export const createOrder = (order) =>
  request('/orders', { method: 'POST', body: JSON.stringify(order) });
export const updateOrderStatus = (id, status) =>
  request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
export const deleteOrder = (id) => request(`/orders/${id}`, { method: 'DELETE' });
