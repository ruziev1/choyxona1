// Controller: so'rovdan ma'lumotni oladi, service ga beradi, javob qaytaradi
const service = require('../services/menu.service');

// Ro'yxat; ?category=... bo'lsa shu kategoriya
async function getAll(req, res) {
  const items = await service.getAll(req.query.category);
  res.json(items);
}

// Bitta taom (:id bo'yicha)
async function getOne(req, res) {
  const item = await service.getById(req.params.id);
  res.json(item);
}

// Yangi taom; 201 = yaratildi
async function create(req, res) {
  const item = await service.create(req.body);
  res.status(201).json(item);
}

// Taomni tahrirlash
async function update(req, res) {
  const item = await service.update(req.params.id, req.body);
  res.json(item);
}

// Taomni o'chirish
async function remove(req, res) {
  await service.remove(req.params.id);
  res.json({ message: "Taom o'chirildi" });
}

module.exports = { getAll, getOne, create, update, remove };
