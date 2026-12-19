// Buyurtma controlleri: so'rovni oladi, service ni chaqiradi, JSON qaytaradi
const service = require('../services/order.service');

// Buyurtmalar ro'yxati; ?status=... bo'yicha filtr
async function getAll(req, res) {
  const orders = await service.getAll(req.query.status);
  res.json(orders);
}

// Bitta buyurtma
async function getOne(req, res) {
  const order = await service.getById(req.params.id);
  res.json(order);
}

// Savatdan yangi buyurtma (201 = yaratildi)
async function create(req, res) {
  const order = await service.create(req.body);
  res.status(201).json(order);
}

// Faqat holatni o'zgartirish (PATCH)
async function updateStatus(req, res) {
  const order = await service.updateStatus(req.params.id, req.body.status);
  res.json(order);
}

// Buyurtmani o'chirish
async function remove(req, res) {
  await service.remove(req.params.id);
  res.json({ message: "Buyurtma o'chirildi" });
}

// Statistika
async function getStats(req, res) {
  const stats = await service.getStats();
  res.json(stats);
}

module.exports = { getAll, getOne, create, updateStatus, remove, getStats };
