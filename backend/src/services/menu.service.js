// Service: tekshiruvlar va bazaga murojaat shu yerda
const prisma = require('../prisma');
const httpError = require('../utils/httpError');

// URL dagi id musbat butun son ekanini tekshiradi
function toId(id) {
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) {
    throw httpError(400, "id noto'g'ri");
  }
  return num;
}

// Kiritilgan ma'lumotni tekshirish.
// isNew = true bo'lsa (yaratishda) nom, kategoriya va narx majburiy.
function validate(body, isNew) {
  const data = {};

  if (isNew || body.name !== undefined) {
    if (!body.name || !String(body.name).trim()) {
      throw httpError(400, 'Taom nomi kiritilmagan');
    }
    data.name = String(body.name).trim();
  }

  if (isNew || body.category !== undefined) {
    if (!body.category || !String(body.category).trim()) {
      throw httpError(400, 'Kategoriya kiritilmagan');
    }
    data.category = String(body.category).trim();
  }

  if (isNew || body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isInteger(price) || price <= 0) {
      throw httpError(400, "Narx musbat butun son bo'lishi kerak");
    }
    data.price = price;
  }

  if (body.description !== undefined) {
    data.description = body.description ? String(body.description) : null;
  }

  if (body.available !== undefined) {
    data.available = Boolean(body.available);
  }

  return data;
}

// Taomlar ro'yxati: kategoriya, keyin nom bo'yicha saralangan
async function getAll(category) {
  const where = category ? { category } : {};
  return prisma.menuItem.findMany({
    where,
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  });
}

// Bitta taom; topilmasa 404
async function getById(id) {
  const item = await prisma.menuItem.findUnique({ where: { id: toId(id) } });
  if (!item) throw httpError(404, 'Taom topilmadi');
  return item;
}

// Tekshirib, bazaga yangi taom yozadi
async function create(body) {
  const data = validate(body, true);
  return prisma.menuItem.create({ data });
}

// Faqat yuborilgan maydonlarni yangilaydi
async function update(id, body) {
  await getById(id); // avval bor-yo'qligini tekshiramiz
  const data = validate(body, false);
  return prisma.menuItem.update({ where: { id: toId(id) }, data });
}

// O'chirish: buyurtmalarda ishlatilgan taomga ruxsat yo'q
async function remove(id) {
  await getById(id);

  // Buyurtmalarda ishlatilgan taomni o'chirsak, eski buyurtmalar buziladi
  const used = await prisma.orderItem.count({ where: { menuItemId: toId(id) } });
  if (used > 0) {
    throw httpError(
      400,
      "Bu taom buyurtmalarda bor. O'chirish o'rniga uni sotuvdan olib qo'ying (available: false)"
    );
  }

  await prisma.menuItem.delete({ where: { id: toId(id) } });
}

module.exports = { getAll, getById, create, update, remove };
