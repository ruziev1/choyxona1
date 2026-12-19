const prisma = require('../prisma');
const httpError = require('../utils/httpError');

// Buyurtma holatlari (tartib bo'yicha)
const STATUSES = ['qabul_qilindi', 'tayyorlanmoqda', 'tayyor'];

// id ni tekshirish
function toId(id) {
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) {
    throw httpError(400, "id noto'g'ri");
  }
  return num;
}

// Buyurtma bilan birga uning qatorlari va taom nomlarini ham olib kelamiz
const includeItems = {
  items: { include: { menuItem: { select: { name: true, category: true } } } },
};

// Buyurtmalar ro'yxati, yangilari birinchi
async function getAll(status) {
  if (status && !STATUSES.includes(status)) {
    throw httpError(400, "Bunday holat yo'q");
  }
  return prisma.order.findMany({
    where: status ? { status } : {},
    include: includeItems,
    orderBy: { createdAt: 'desc' },
  });
}

// Bitta buyurtma; topilmasa 404
async function getById(id) {
  const order = await prisma.order.findUnique({
    where: { id: toId(id) },
    include: includeItems,
  });
  if (!order) throw httpError(404, 'Buyurtma topilmadi');
  return order;
}

// Savatdan buyurtma yaratish.
// body: { customerName: "Ali", items: [{ menuItemId: 1, quantity: 2 }, ...] }
async function create(body) {
  const customerName = body.customerName ? String(body.customerName).trim() : '';
  if (!customerName) throw httpError(400, 'Mijoz ismi kiritilmagan');

  const cart = body.items;
  if (!Array.isArray(cart) || cart.length === 0) {
    throw httpError(400, "Savat bo'sh");
  }

  // Har bir qatorni tekshiramiz
  for (const row of cart) {
    const qty = Number(row.quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      throw httpError(400, "Miqdor musbat butun son bo'lishi kerak");
    }
  }

  // Savatdagi taomlarni bazadan olamiz.
  // Narxni mijozdan emas, bazadan olamiz: aks holda kimdir narxni o'zgartirib yuborishi mumkin.
  const ids = cart.map((row) => Number(row.menuItemId));
  const menuItems = await prisma.menuItem.findMany({ where: { id: { in: ids } } });

  // Jami summa va buyurtma qatorlarini tayyorlaymiz
  let total = 0;
  const orderItems = [];

  for (const row of cart) {
    const menuItem = menuItems.find((m) => m.id === Number(row.menuItemId));
    if (!menuItem) {
      throw httpError(400, `Taom topilmadi (id: ${row.menuItemId})`);
    }
    if (!menuItem.available) {
      throw httpError(400, `"${menuItem.name}" hozir sotuvda yo'q`);
    }

    const quantity = Number(row.quantity);
    total += menuItem.price * quantity; // JAMI SUMMA shu yerda hisoblanadi

    orderItems.push({
      menuItemId: menuItem.id,
      quantity,
      price: menuItem.price, // buyurtma paytidagi narxni saqlab qo'yamiz
    });
  }

  return prisma.order.create({
    data: {
      customerName,
      total,
      items: { create: orderItems }, // buyurtma va uning qatorlari birga yoziladi
    },
    include: includeItems,
  });
}

// Buyurtma holatini o'zgartirish
async function updateStatus(id, status) {
  if (!STATUSES.includes(status)) {
    throw httpError(400, `Holat quyidagilardan biri bo'lishi kerak: ${STATUSES.join(', ')}`);
  }

  const order = await getById(id);

  // Holat faqat oldinga yuradi: qabul_qilindi → tayyorlanmoqda → tayyor
  if (STATUSES.indexOf(status) < STATUSES.indexOf(order.status)) {
    throw httpError(400, 'Holatni orqaga qaytarib bo\'lmaydi');
  }

  return prisma.order.update({
    where: { id: order.id },
    data: { status },
    include: includeItems,
  });
}

// Buyurtmani o'chirish
async function remove(id) {
  const order = await getById(id);
  // OrderItem lar schema dagi onDelete: Cascade tufayli o'zi o'chadi
  await prisma.order.delete({ where: { id: order.id } });
}

// Statistika: buyurtmalar soni, tushum, holatlar va eng ko'p sotilgan taomlar
async function getStats() {
  const orders = await prisma.order.findMany();

  // Umumiy son va tushum
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  // Har bir holatda nechta buyurtma bor
  const byStatus = {};
  for (const s of STATUSES) {
    byStatus[s] = orders.filter((o) => o.status === s).length;
  }

  // Bugungi buyurtmalar
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayOrders = orders.filter((o) => o.createdAt >= today);
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);

  // Eng ko'p sotilgan 5 ta taom
  const grouped = await prisma.orderItem.groupBy({
    by: ['menuItemId'],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: 5,
  });
  const names = await prisma.menuItem.findMany({
    where: { id: { in: grouped.map((g) => g.menuItemId) } },
    select: { id: true, name: true },
  });
  const topItems = grouped.map((g) => ({
    menuItemId: g.menuItemId,
    name: names.find((n) => n.id === g.menuItemId)?.name,
    quantity: g._sum.quantity,
  }));

  // Frontendga qaytadigan statistika
  return {
    totalOrders,
    totalRevenue,
    averageCheck: totalOrders ? Math.round(totalRevenue / totalOrders) : 0,
    todayOrders: todayOrders.length,
    todayRevenue,
    byStatus,
    topItems,
  };
}

module.exports = { getAll, getById, create, updateStatus, remove, getStats, STATUSES };
