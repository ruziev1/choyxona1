// Bazaga boshlang'ich menyuni yozish: npm run db:seed
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const menu = [
  { name: 'Osh', category: 'Taomlar', price: 35000, description: "Toshkentcha to'y oshi" },
  { name: "Lag'mon", category: 'Taomlar', price: 30000, description: "Qo'lda cho'zilgan lag'mon" },
  { name: 'Manti', category: 'Taomlar', price: 28000, description: '5 dona' },
  { name: "Sho'rva", category: 'Taomlar', price: 25000 },
  { name: 'Achchiq-chuchuk', category: 'Salatlar', price: 12000 },
  { name: 'Sezar', category: 'Salatlar', price: 22000 },
  { name: "Ko'k choy", category: 'Ichimliklar', price: 5000, description: 'Choynakda' },
  { name: 'Kofe latte', category: 'Ichimliklar', price: 18000 },
  { name: 'Limonad', category: 'Ichimliklar', price: 15000 },
  { name: 'Napoleon', category: 'Shirinliklar', price: 16000 },
  { name: 'Chizkeyk', category: 'Shirinliklar', price: 20000 },
];

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();

  for (const item of menu) {
    await prisma.menuItem.create({ data: item });
  }
  console.log(`${menu.length} ta taom qo'shildi`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
