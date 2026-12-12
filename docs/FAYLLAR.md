# Choyxona loyihasi: har bir fayl nima qiladi

`node_modules`, `dist`, `.expo` papkalari kutubxona yoki avtomatik yaratilgan fayllar. Ularni qo'lda yozmaganmiz, tushuntirish shart emas.

## 0. Ildiz papka

| Fayl | Vazifasi |
|---|---|
| `README.md` | Loyiha tavsifi, ishga tushirish, API ro'yxati. Ustoz birinchi ochadigan fayl. |
| `.gitignore` | Git'ga tushmasligi kerak bo'lganlar: `node_modules`, `.env`, baza fayllari, `dist`. |
| `backend-deploy.tar.gz` | Serverga yuborilgan backend arxivi. Vaqtinchalik, loyihaning qismi emas. |
| `web-dist.tar.gz` | Serverga yuborilgan tayyor web sayt arxivi. Vaqtinchalik. |

---

## 1. Backend (`backend/`)

### `package.json`
Loyiha pasporti. `scripts`:
- `npm run dev`: `nodemon` bilan ishga tushiradi (kod o'zgarsa o'zi qayta yonadi).
- `npm start`: oddiy ishga tushirish.
- `npm run db:migrate`: bazani sxema bo'yicha yangilash.
- `npm run db:seed`: boshlang'ich menyuni yozish.

`dependencies` (ishlashi uchun kerak): `express`, `cors`, `dotenv`, `@prisma/client`.
`devDependencies` (faqat ishlab chiqishda): `prisma`, `nodemon`.

### `package-lock.json`
O'rnatilgan kutubxonalarning aniq versiyalari. npm o'zi yozadi, qo'lda tahrirlanmaydi.

### `.env` va `.env.example`
```
DATABASE_URL="file:./dev.db"
PORT=3000
```
`.env` haqiqiy sozlamalar (ulashilmaydi). `.env.example` namuna.

### `prisma/schema.prisma`
Bazaning tasviri. 3 qism:
- `generator client`: Prisma JavaScript kutubxonasini yaratadi.
- `datasource db`: baza turi SQLite, manzili `.env` dan.
- `model`: `MenuItem`, `Order`, `OrderItem` jadvallari.

Belgilar: `@id` — asosiy kalit, `@default(autoincrement())` — o'zi o'sadigan raqam, `?` — bo'sh qolishi mumkin, `@relation` — jadvallar bog'lanishi, `onDelete: Cascade` — buyurtma o'chsa qatorlari ham o'chadi.

### `prisma/migrations/20261208174619_init/migration.sql`
Prisma sxemadan yaratgan SQL: 3 ta `CREATE TABLE`. `OrderItem → Order` da `ON DELETE CASCADE`, `OrderItem → MenuItem` da `ON DELETE RESTRICT` (ishlatilgan taomni bazaning o'zi ham o'chirtirmaydi).

### `prisma/migrations/migration_lock.toml`
Migratsiyalar qaysi baza uchun ekanini yozib qo'yadi (`sqlite`).

### `prisma/seed.js`
Bazani 11 ta taom bilan to'ldiradi.
- `menu` massivi: 4 kategoriya (Taomlar, Salatlar, Ichimliklar, Shirinliklar).
- `main()`: avval eski ma'lumotni o'chiradi (`OrderItem` → `Order` → `MenuItem`, bog'lanish sababli shu tartibda), keyin taomlarni yozadi.
- Oxirida `prisma.$disconnect()` ulanishni yopadi.

**Diqqat:** seed ishga tushirilsa, barcha buyurtmalar o'chadi.

### `prisma/dev.db`
Bazaning o'zi (SQLite, bitta fayl).

### `src/server.js`
Backendning kirish nuqtasi.
1. `require('dotenv').config()` — `.env` ni o'qiydi.
2. `app.use(cors())` — boshqa manzildan so'rovga ruxsat.
3. `app.use(express.json())` — kelgan JSON ni `req.body` ga aylantiradi.
4. `GET /` — "Kafe API ishlayapti".
5. `/api/menu`, `/api/orders` — routerlarni ulaydi.
6. 404 ushlagich — noma'lum manzil.
7. Xato ushlagich (4 parametrli funksiya) — `err.status` va `err.message` ni JSON qiladi.
8. `app.listen(PORT)` — serverni yoqadi.

### `src/prisma.js`
Bitta `PrismaClient` yaratib eksport qiladi. Hamma service shu bittadan foydalanadi, har safar yangi ulanish ochilmaydi.

### `src/utils/httpError.js`
Status kodli xato yaratadi: `throw httpError(404, 'Taom topilmadi')`.

### `src/routes/menu.routes.js`
5 ta endpointni controller funksiyalariga bog'laydi (GET ro'yxat, GET bitta, POST, PUT, DELETE).

### `src/routes/order.routes.js`
6 ta endpoint. `/stats` `/:id` dan oldin yozilgan, aks holda "stats" id deb o'qiladi.

### `src/controllers/menu.controller.js`
`getAll`, `getOne`, `create`, `update`, `remove`. Har biri: `req` dan ma'lumot oladi → service'ni chaqiradi → `res` bilan javob beradi. `create` `201` qaytaradi.

### `src/controllers/order.controller.js`
Xuddi shunday: `getAll`, `getOne`, `create`, `updateStatus`, `remove`, `getStats`.

### `src/services/menu.service.js`
- `toId(id)`: id musbat butun sonmi.
- `validate(body, isNew)`: yaratishda nom, kategoriya, narx majburiy; tahrirlashda faqat kelgan maydonlar.
- `getAll(category)`: kategoriya filtri, saralash.
- `getById`: topilmasa 404.
- `create`, `update`: tekshirib yozadi.
- `remove`: buyurtmalarda ishlatilgan taomni o'chirmaydi (400).

### `src/services/order.service.js`
Loyihaning asosiy mantig'i.
- `STATUSES`: holatlar tartibi.
- `includeItems`: buyurtma bilan qatorlari va taom nomlarini ham olish.
- `getAll(status)`, `getById(id)`.
- `create(body)`: ism, savat, miqdorni tekshiradi → narxni bazadan oladi → `total` ni hisoblaydi → buyurtma va qatorlarni birga yozadi.
- `updateStatus`: faqat oldinga.
- `remove`: buyurtmani o'chiradi (qatorlari cascade bilan).
- `getStats`: soni, tushum, o'rtacha chek, bugungi, holatlar, top 5 taom (`groupBy`).

### `postman/Kafe-API.postman_collection.json`
Postman'ga import qilinadigan tayyor so'rovlar: Menu (6 ta), Orders (7 ta).

---

## 2. Web (`web/`)

### `package.json`
`npm run dev` (ishlab chiqish), `build` (tayyor sayt), `preview`, `lint` (kodni tekshirish).
Kutubxonalar: `react`, `react-dom`, `react-router-dom`, `vite`.

### `vite.config.js`
Vite sozlamasi, faqat React plagini ulangan.

### `index.html`
Yagona HTML sahifa. Ichida `<div id="root">` bor, React hammasini shu yerga chizadi.

### `.env`, `.env.example`
`VITE_API_URL` — backend manzili.

### `.gitignore`, `.oxlintrc.json`
Git e'tiborsiz qoldiradiganlar va kod tekshiruvchi (oxlint) sozlamasi.

### `public/favicon.svg`, `public/icons.svg`
Brauzer tabidagi belgi va ikonlar (Vite shablonidan qolgan bo'lishi mumkin).

### `src/main.jsx`
React'ni `#root` ga ulaydi, `index.css` ni yuklaydi. `StrictMode` — ishlab chiqishda xatolarni topishga yordam beradi.

### `src/App.jsx`
- Header va navigatsiya (savatdagi son bilan).
- `cart` holati, `localStorage` ga saqlanadi.
- `addToCart`, `changeQuantity`, `clearCart`.
- `Routes`: 7 ta manzil va "Sahifa topilmadi".

### `src/api.js`
Umumiy `request()` (fetch + xatoni ushlash) va har endpoint uchun bitta funksiya: `getMenu`, `createOrder`, `updateOrderStatus` va boshqalar.

### `src/utils.js`
`formatPrice`, `formatDate`, `STATUS_LABELS`, `NEXT_STATUS`.

### `src/index.css`
Barcha dizayn. Boshida `:root` da ranglar (o'zgaruvchilar), keyin bo'limlar: header, tugmalar, tablar, kartochkalar, savat, formalar, buyurtmalar, statistika. Oxirida `@media (max-width: 760px)` — telefon ekraniga moslash.

### `src/pages/MenuPage.jsx`
Menyu kartochkalari, kategoriya tablari, savatga qo'shish, tahrirlash, sotuvdan olish, o'chirish.

### `src/pages/CartPage.jsx`
Savat qatorlari, +/−, jami, ism kiritish, buyurtma yuborish. Muvaffaqiyatli bo'lsa buyurtma sahifasiga o'tadi.

### `src/pages/OrdersPage.jsx`
Buyurtmalar ro'yxati, holat filtri, keyingi holatga o'tkazish tugmasi.

### `src/pages/OrderDetailPage.jsx`
Bitta buyurtma: bosqichlar chizig'i, taomlar, jami, holat va o'chirish tugmalari.

### `src/pages/MenuFormPage.jsx`
Bitta forma ikki ish uchun: `/menu/new` — qo'shish, `/menu/:id/edit` — tahrirlash.

### `src/pages/StatsPage.jsx`
4 ta ko'rsatkich kartasi, holatlar bo'yicha son, eng ko'p sotilgan taomlar chiziqlari.

### `dist/`
`npm run build` natijasi, serverga shu qo'yilgan.

---

## 3. Mobil (`mobile/`)

### `index.js`
Kirish nuqtasi: `registerRootComponent(App)` ilovani ro'yxatdan o'tkazadi.

### `App.js`
- `screen` holati: `menu`, `cart`, `orders`, `detail`.
- `cart` va uning funksiyalari.
- Yuqori panel, ochiq ekran, pastki tab bar (`TabButton`).
- `SafeAreaView` — telefon chetlariga kontent kirib ketmasligi uchun.

### `src/api.js`
Web'dagi bilan bir xil mantiq, manzil `EXPO_PUBLIC_API_URL` dan.

### `src/utils.js`
`formatPrice`, `formatDate`, holat nomlari, `colors`, `STATUS_COLORS`.

### `src/components/StatusBadge.js`
Holatni rangli yorliq qilib ko'rsatadi. Ikki ekranda qayta ishlatiladi.

### `src/screens/MenuScreen.js`
Menyu ro'yxati (`FlatList`), kategoriyalar, savatga qo'shish, pastga tortib yangilash. Sotuvda yo'q taomlar ko'rsatilmaydi.

### `src/screens/CartScreen.js`
Savat, +/−, ism, buyurtma berish. `KeyboardAvoidingView` klaviatura maydonni yopmasligi uchun.

### `src/screens/OrdersScreen.js`
Buyurtmalar ro'yxati, pastga tortib yangilash, bosilsa tafsilotga o'tadi (`openOrder`).

### `src/screens/OrderDetailScreen.js`
Bitta buyurtma: bosqichlar, taomlar, holatni o'zgartirish, o'chirish (`confirmDelete` bilan tasdiqlash), `goBack`.

### `app.json`
Ilova sozlamalari: nomi "Choyxona", ikonka, `android.package: uz.choyxona.app`, EAS `projectId`.

### `eas.json`
APK yig'ish profili: `buildType: apk` va serverdagi API manzili.

### `.easignore`
EAS bulutiga yuklanmaydiganlar: `node_modules`, `.env`, `.expo`, `dist`.

### `.env`, `.env.example`
Ishlab chiqishda telefon ulanadigan backend manzili (kompyuterning Wi-Fi IP'si).

### `.gitignore`, `LICENSE`
Git qoidalari va Expo shablonidan kelgan litsenziya.

### `assets/`
Ilova ikonkalari va splash (ochilish) rasmi.

---

## 4. Hujjatlar (`docs/`)

| Fayl | Vazifasi |
|---|---|
| `db-diagram.dbml` | dbdiagram.io ga qo'yilsa baza diagrammasi chiziladi. |
| `screenshots/` | Web va mobil skrinshotlari (4 + 4 ta). |
| `Readme.md` | Himoya uchun tushuntirish va savol-javoblar. |
| `HISOBOT.md` | Qilingan ishlar va deploy hisoboti. |
| `FAYLLAR.md` | Shu fayl. |

---

## 5. Ustozga ko'rsatish tartibi

Hamma faylni aytib chiqmang. Shu 6 tasi yetadi:

1. `schema.prisma` — baza.
2. `server.js` — kirish nuqtasi.
3. `order.routes.js` — manzillar.
4. `order.controller.js` — so'rov va javob.
5. `order.service.js` — hisob-kitob (eng muhimi).
6. `web/src/api.js` — frontend backendga qanday ulanadi.
