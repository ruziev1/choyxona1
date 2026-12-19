// .env faylidagi sozlamalarni (PORT, DATABASE_URL) o'qiymiz
require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Menyu va buyurtma manzillari alohida fayllarda
const menuRoutes = require('./routes/menu.routes');
const orderRoutes = require('./routes/order.routes');

// Express ilovasini yaratamiz
const app = express();

app.use(cors()); // web va mobil ilova boshqa manzildan murojaat qila olishi uchun
app.use(express.json()); // body dagi JSON ni o'qish uchun

// Server ishlayotganini tekshirish uchun oddiy manzil
app.get('/', (req, res) => {
  res.json({ message: 'Kafe API ishlayapti' });
});

// /api/menu va /api/orders so'rovlarini o'z routerlariga yo'naltiramiz
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);

// Topilmagan manzil
app.use((req, res) => {
  res.status(404).json({ error: 'Bunday manzil topilmadi' });
});

// Xatolarni ushlash: service da throw qilingan xato shu yerga keladi
// (Express 5 async funksiyadagi xatoni o'zi shu yerga uzatadi)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: err.message || 'Serverda xatolik' });
});

// Serverni ishga tushiramiz (port .env dan, bo'lmasa 3000)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} da ishga tushdi`);
});
