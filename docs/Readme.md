
Bu fayl himoya paytida gapirish uchun yozilgan. Tartib: **umumiy g'oya → baza → backend → web → mobil → demo → savollar**.
Har bo'limda avval "nima qiladi", keyin "kod qayerda va qanday ishlaydi" bor.

---

## 1. Loyiha nima haqida (30 soniya)

> "Men kafe uchun menyu va buyurtma tizimi yaratdim. Mijoz menyudan taom tanlab savatga qo'shadi va buyurtma beradi. Oshpaz/administrator buyurtma holatini o'zgartiradi: *qabul qilindi → tayyorlanmoqda → tayyor*. Bitta backend bor, unga ikkita ilova ulangan: **web (React)** va **mobil (React Native + Expo)**."

Talab qilingan narsalar va qayerda bajarilgani:

| Talab | Qayerda |
|---|---|
| 2 ta model CRUD | `MenuItem` (taom) va `Order` (buyurtma) |
| Router → controller → service | `backend/src/routes`, `controllers`, `services` |
| Hisob-kitob service da | `order.service.js` → jami summa, statistika |
| React web, 3–4 sahifa | `web/src/pages` (6 ta sahifa) |
| Expo mobil, 3–4 ekran | `mobile/src/screens` (4 ta ekran) |
| Postman | `backend/postman/Kafe-API.postman_collection.json` |
| README, DB diagramma | `README.md`, `docs/db-diagram.dbml` |

---

## 2. Umumiy arxitektura

```
 Web (React, :5173) ──┐
                      ├──► HTTP + JSON ──► Backend (Express, :3000) ──► Prisma ──► SQLite (dev.db)
 Mobil (Expo, :8081) ─┘
```

- Web va mobil **bazaga to'g'ridan-to'g'ri tegmaydi**. Ular faqat backendga `fetch` bilan so'rov yuboradi.
- Backend so'rovni tekshiradi, bazaga yozadi/o'qiydi va JSON qaytaradi.
- Shu sababli bitta backend ikkala ilovaga xizmat qiladi, qoidalar (tekshiruv, summa hisobi) bir joyda turadi.

---

## 3. Ma'lumotlar bazasi — `backend/prisma/schema.prisma`

Prisma — ORM: SQL yozmasdan, JavaScript orqali baza bilan ishlaymiz. Baza — SQLite (bitta fayl `dev.db`).

3 ta jadval:

```prisma
model MenuItem {            // taom
  id          Int      @id @default(autoincrement())
  name        String
  category    String
  price       Int
  description String?       // ? — majburiy emas
  available   Boolean  @default(true)   // sotuvda bormi
  createdAt   DateTime @default(now())
  orderItems  OrderItem[]
}

model Order {               // buyurtma
  id           Int      @id @default(autoincrement())
  customerName String
  status       String   @default("qabul_qilindi")
  total        Int                       // jami summa
  createdAt    DateTime @default(now())
  items        OrderItem[]
}

model OrderItem {           // buyurtma qatori
  id         Int @id @default(autoincrement())
  orderId    Int
  menuItemId Int
  quantity   Int
  price      Int            // buyurtma paytidagi narx
  order      Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  menuItem   MenuItem @relation(fields: [menuItemId], references: [id])
}
```

**Nima uchun 3 ta jadval?**
Bitta buyurtmada bir nechta taom bo'ladi (many-to-many). Shuning uchun `Order` va `MenuItem` orasida yordamchi jadval `OrderItem` kerak: *qaysi buyurtmada, qaysi taomdan, nechta*.

```
MenuItem 1 ────< OrderItem >──── 1 Order
```

**Muhim qarorlar (ustoz so'rashi mumkin):**
1. `OrderItem.price` — narxni qatorda alohida saqlaymiz. Taom narxi keyin o'zgarsa ham eski buyurtmalar summasi buzilmaydi.
2. `onDelete: Cascade` — buyurtma o'chirilsa, uning qatorlari ham o'zi o'chadi.
3. `status` — oddiy `String`, qiymatlari kodda belgilangan: `qabul_qilindi`, `tayyorlanmoqda`, `tayyor`.

`seed.js` — bazani boshlang'ich 11 ta taom bilan to'ldiradi (`npm run db:seed`).

---

## 4. Backend — router → controller → service

### 4.1 Nima uchun 3 qatlam?

| Qatlam | Vazifasi | Misol |
|---|---|---|
| **Route** | Qaysi manzil qaysi funksiyaga borishini aytadi | `router.post('/', controller.create)` |
| **Controller** | So'rovdan ma'lumotni oladi, service ni chaqiradi, javob qaytaradi | `res.status(201).json(order)` |
| **Service** | Tekshiruv, hisob-kitob, bazaga murojaat | `prisma.order.create(...)` |

Ustoz talabi: *hisob-kitob service da bo'lsin* — bizda jami summa va statistika `order.service.js` ichida.

### 4.2 `server.js` — kirish nuqtasi

```js
require('dotenv').config();          // .env dan PORT, DATABASE_URL ni o'qiydi
const app = express();

app.use(cors());                     // web/mobil boshqa portdan so'rov yubora olishi uchun
app.use(express.json());             // so'rov body dagi JSON ni req.body ga aylantiradi

app.use('/api/menu', menuRoutes);    // /api/menu/... → menu.routes.js
app.use('/api/orders', orderRoutes); // /api/orders/... → order.routes.js

app.use((req, res) => res.status(404).json({ error: 'Bunday manzil topilmadi' }));

// Xato ushlagich — 4 ta parametr (err, req, res, next)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Serverda xatolik' });
});
```

- `app.use(...)` ketma-ketligi muhim: avval middleware, keyin routelar, oxirida 404 va xato ushlagich.
- Express 5 da `async` funksiyadagi `throw` o'zi xato ushlagichga boradi, shuning uchun controllerlarda `try/catch` yozmadik.

### 4.3 `httpError.js` — status kodli xato

```js
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}
// ishlatilishi: throw httpError(404, 'Taom topilmadi')
```

Service da `throw httpError(400, "...")` qilamiz → xato ushlagich uni `{ "error": "..." }` ko'rinishida mijozga yuboradi. Web va mobil shu `error` matnini ekranda ko'rsatadi.

### 4.4 API manzillari

**Menyu** (`menu.routes.js`):

| Metod | Manzil | Vazifasi |
|---|---|---|
| GET | `/api/menu?category=...` | ro'yxat (kategoriya bo'yicha filtr) |
| GET | `/api/menu/:id` | bitta taom |
| POST | `/api/menu` | yangi taom |
| PUT | `/api/menu/:id` | tahrirlash |
| DELETE | `/api/menu/:id` | o'chirish |

**Buyurtmalar** (`order.routes.js`):

| Metod | Manzil | Vazifasi |
|---|---|---|
| GET | `/api/orders/stats` | statistika |
| GET | `/api/orders?status=tayyor` | ro'yxat (holat bo'yicha filtr) |
| GET | `/api/orders/:id` | bitta buyurtma |
| POST | `/api/orders` | savatdan buyurtma yaratish |
| PATCH | `/api/orders/:id/status` | holatni o'zgartirish |
| DELETE | `/api/orders/:id` | o'chirish |

> Diqqat: `/stats` route `/:id` dan **oldin** yozilgan. Aks holda Express "stats" so'zini id deb o'ylaydi.

### 4.5 Controller (qisqa va sodda)

```js
async function create(req, res) {
  const order = await service.create(req.body);  // ishni service ga topshiradi
  res.status(201).json(order);                   // 201 = yaratildi
}
```
Controller faqat 3 ish qiladi: `req` dan olish → service chaqirish → `res` qaytarish. Mantiq yo'q.

### 4.6 `menu.service.js` — taom bilan ishlash

- `toId(id)` — URL dagi id raqam va musbat ekanini tekshiradi, bo'lmasa `400 "id noto'g'ri"`.
- `validate(body, isNew)` — kiritilgan ma'lumotni tekshiradi:
  - yaratishda (`isNew = true`) nom, kategoriya, narx **majburiy**;
  - tahrirlashda faqat kelgan maydonlar tekshiriladi (shu sababli `{ available: false }` yuborib taomni sotuvdan olish mumkin);
  - narx musbat butun son bo'lishi shart.
- `getAll(category)` — `findMany`, kategoriya va nom bo'yicha saralangan.
- `getById` — topilmasa `404`.
- `remove(id)` — **muhim qoida**: agar taom biror buyurtmada ishlatilgan bo'lsa, o'chirishga ruxsat berilmaydi (`400`), chunki eski buyurtmalar buziladi. O'rniga `available: false` qilinadi.

```js
const used = await prisma.orderItem.count({ where: { menuItemId: toId(id) } });
if (used > 0) throw httpError(400, "Bu taom buyurtmalarda bor. ...");
```

### 4.7 `order.service.js` — loyihaning yuragi

#### a) `create` — buyurtma yaratish (eng muhim funksiya)

Web/mobil yuboradigan body:
```json
{ "customerName": "Ali", "items": [ { "menuItemId": 1, "quantity": 2 }, { "menuItemId": 7, "quantity": 1 } ] }
```

Qadamlar:

1. **Tekshiruv**: ism bo'sh emas; `items` massiv va bo'sh emas; har bir `quantity` musbat butun son.
2. **Narxni bazadan olish**: `prisma.menuItem.findMany({ where: { id: { in: ids } } })`.
   Narxni mijozdan olmaymiz — aks holda kimdir so'rovni o'zgartirib narxni 1 so'm qilib yuborishi mumkin (xavfsizlik).
3. **Har bir qator uchun**: taom topilganini va `available` ekanini tekshiramiz; keyin
   ```js
   total += menuItem.price * quantity;   // JAMI SUMMA shu yerda hisoblanadi
   orderItems.push({ menuItemId, quantity, price: menuItem.price });
   ```
4. **Bir so'rovda yozish**:
   ```js
   prisma.order.create({
     data: { customerName, total, items: { create: orderItems } },
     include: includeItems,
   });
   ```
   `items: { create: [...] }` — Prisma buyurtmani va uning barcha qatorlarini birga yozadi (nested write).

> Frontendda ham "Jami" ko'rsatiladi, lekin u faqat ko'rsatish uchun. Haqiqiy summani backend hisoblaydi.

#### b) `updateStatus` — holat faqat oldinga yuradi

```js
const STATUSES = ['qabul_qilindi', 'tayyorlanmoqda', 'tayyor'];
if (STATUSES.indexOf(status) < STATUSES.indexOf(order.status)) {
  throw httpError(400, "Holatni orqaga qaytarib bo'lmaydi");
}
```
Massivdagi tartib raqami (indeks) bo'yicha solishtiramiz: yangi holat eskisidan oldin bo'lsa — xato.

#### c) `getStats` — statistika

- jami buyurtmalar soni va tushum — `reduce` bilan yig'indi;
- o'rtacha chek = tushum / buyurtmalar soni;
- bugungi buyurtmalar — `today.setHours(0,0,0,0)` dan keyingilar;
- holatlar bo'yicha soni — `filter`;
- **eng ko'p sotilgan 5 taom** — `prisma.orderItem.groupBy({ by: ['menuItemId'], _sum: { quantity: true }, orderBy: ..., take: 5 })`, keyin taom nomlari alohida so'rov bilan olinadi.

#### d) `includeItems`

```js
const includeItems = { items: { include: { menuItem: { select: { name: true, category: true } } } } };
```
Buyurtma bilan birga uning qatorlari va har qatordagi taom nomi ham keladi, shunda frontend "Osh ×2" deb yoza oladi.

---

## 5. Web ilova (React + Vite) — `web/src`

### 5.1 Tuzilma

| Fayl | Vazifasi |
|---|---|
| `main.jsx` | ilovani `#root` ga ulaydi |
| `App.jsx` | sarlavha, navigatsiya, **marshrutlar**, **savat holati** |
| `api.js` | backendga barcha so'rovlar |
| `utils.js` | narx/sana formatlash, holat nomlari |
| `pages/` | 6 ta sahifa |

### 5.2 `api.js` — bitta umumiy `request` funksiyasi

```js
async function request(path, options = {}) {
  const res = await fetch(API_URL + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Xatolik yuz berdi');   // backend xabarini o'zi chiqaradi
  return data;
}
export const getMenu = (category) => request('/menu' + ...);
export const createOrder = (order) => request('/orders', { method: 'POST', body: JSON.stringify(order) });
```
Hamma so'rov shu bitta funksiyadan o'tadi, shu sababli kod takrorlanmaydi. Backend manzili `.env` dagi `VITE_API_URL` dan olinadi.

### 5.3 `App.jsx` — marshrutlash va savat

**Marshrutlar** (React Router):

| Manzil | Sahifa |
|---|---|
| `/` | MenuPage — menyu |
| `/cart` | CartPage — savat |
| `/orders` | OrdersPage — buyurtmalar ro'yxati |
| `/orders/:id` | OrderDetailPage — buyurtma tafsiloti |
| `/menu/new`, `/menu/:id/edit` | MenuFormPage — qo'shish/tahrirlash |
| `/stats` | StatsPage — statistika |

**Savat `App.jsx` da turadi** (`useState`), chunki u bir nechta sahifaga kerak (menyu — qo'shish, savat — ko'rish, sarlavha — sonini ko'rsatish). Savat `props` orqali sahifalarga beriladi.

```js
const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart')) || []);
useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)); }, [cart]);
```
`localStorage` — sahifa yangilansa ham savat yo'qolmaydi.

```js
function addToCart(item) {
  const exists = cart.find((c) => c.id === item.id);
  if (exists) setCart(cart.map((c) => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
  else        setCart([...cart, { id: item.id, name: item.name, price: item.price, quantity: 1 }]);
}
function changeQuantity(id, delta) {
  setCart(cart.map(c => c.id === id ? { ...c, quantity: c.quantity + delta } : c)
              .filter(c => c.quantity > 0));      // 0 bo'lsa savatdan chiqadi
}
```
State ni to'g'ridan-to'g'ri o'zgartirmaymiz — `map`, `filter`, spread (`...`) bilan **yangi** massiv yaratamiz (React shuni talab qiladi).

### 5.4 Sahifalar

**MenuPage** — taomlar ro'yxati
- `useEffect(() => { loadMenu(); }, [])` — sahifa ochilganda bir marta yuklaydi.
- 3 ta holat: `loading`, `error`, `menu` — yuklanayotganda "Yuklanmoqda...", xatoda xabar.
- Kategoriyalar menyudan o'zidan olinadi: `['Hammasi', ...new Set(menu.map(m => m.category))]` (`Set` takrorlarni olib tashlaydi).
- Kategoriya tanlansa `filter` bilan ko'rsatiladi.
- Har kartada: "Savatga", "Tahrirlash", "Sotuvdan olish/qaytarish" (`PUT {available}`), "O'chirish" (`confirm` bilan; backend rad etsa `alert` da sabab chiqadi).
- `available: false` taomda "Savatga" tugmasi `disabled`.

**MenuFormPage** — bitta forma ikki vazifada
- `useParams()` dan `id` bor bo'lsa — tahrirlash, yo'q bo'lsa — qo'shish: `const isEdit = Boolean(id)`.
- Tahrirlashda `useEffect` eski ma'lumotni olib formaga to'ldiradi.
- Controlled inputs: `value={form.name} onChange={handleChange}`; bitta `handleChange` hamma maydonni `name` atributi bo'yicha yangilaydi.
- `handleSubmit`: `e.preventDefault()` → `createMenuItem` yoki `updateMenuItem` → `navigate('/')`. Backend tekshiruv xatosi formada qizil matn bo'lib chiqadi.

**CartPage** — savat va buyurtma berish
- Savat bo'sh bo'lsa "Savat bo'sh" xabari.
- +/− tugmalari `changeQuantity` ni chaqiradi.
- "Buyurtma berish" → `createOrder({ customerName, items: [{menuItemId, quantity}] })` → muvaffaqiyatli bo'lsa `clearCart()` va `navigate('/orders/' + order.id)`.
- `sending` holati — tugmani yuborish paytida o'chirib qo'yadi (ikki marta bosilmasligi uchun).

**OrdersPage** — buyurtmalar
- Holat bo'yicha filtr tablari: `useEffect(..., [status])` — status o'zgarganda qayta yuklaydi.
- Har qatorda "keyingi holat" tugmasi: `NEXT_STATUS[order.status]` (qabul_qilindi → tayyorlanmoqda → tayyor). "Tayyor" da tugma yo'q.

**OrderDetailPage** — tafsilot
- `useParams()` dan `id` → `getOrder(id)`.
- Holat bosqichlari chizig'i: `steps.indexOf(order.status)` gacha bo'lganlar `done` klassini oladi.
- Qatorlar `narx × miqdor`, pastda jami (backend hisoblagan `order.total`).
- Holatni o'zgartirish va o'chirish tugmalari.

**StatsPage** — statistika
- `getStats()` natijasi 4 ta kartada: jami buyurtmalar, tushum, o'rtacha chek, bugun.
- "Eng ko'p sotilgan" — gorizontal chiziqlar: `width = quantity / max * 100%` (eng ko'p sotilgani 100%).

### 5.5 `utils.js`
- `formatPrice(35000)` → `"35 000 so'm"`.
- `STATUS_LABELS` — backenddagi `qabul_qilindi` ni ekranda "Qabul qilindi" qilib ko'rsatadi.
- `NEXT_STATUS` — keyingi holatni topish uchun.

---

## 6. Mobil ilova (React Native + Expo) — `mobile`

Mantiq web bilan bir xil, faqat komponentlar boshqa: `div` o'rniga `View`, `p` o'rniga `Text`, `button` o'rniga `Pressable`, ro'yxat uchun `FlatList`.

### 6.1 `App.js` — ekranlar almashinuvi

Navigatsiya kutubxonasisiz, oddiy `useState` bilan:
```js
const [screen, setScreen] = useState('menu');   // 'menu' | 'cart' | 'orders' | 'detail'
const [orderId, setOrderId] = useState(null);
...
{screen === 'menu'   && <MenuScreen cart={cart} addToCart={addToCart} />}
{screen === 'cart'   && <CartScreen ... onOrdered={openOrder} />}
{screen === 'orders' && <OrdersScreen openOrder={openOrder} />}
{screen === 'detail' && <OrderDetailScreen orderId={orderId} goBack={...} />}
```
Savat (`cart`) shu yerda saqlanadi, pastda tab bar (Menyu / Savat (n) / Buyurtmalar). `SafeAreaView` — iPhone chuqurchasi va pastki chiziq tagiga kontent kirib ketmasligi uchun.

### 6.2 Ekranlar

| Ekran | Nima qiladi |
|---|---|
| **MenuScreen** | menyuni yuklaydi, kategoriyalar gorizontal `ScrollView` da, taomlar `FlatList` da; sotuvda yo'q taomlar mijozga **ko'rsatilmaydi**; pastga tortib yangilash (`onRefresh`); xatoda "Qayta urinish" tugmasi |
| **CartScreen** | savat qatorlari, +/−, jami, ism kiritish (`TextInput`), buyurtma berish. `KeyboardAvoidingView` — iPhone da klaviatura ism maydonini yopmasligi uchun; `keyboardShouldPersistTaps="handled"` — klaviatura ochiqligida tugma birinchi bosishda ishlashi uchun |
| **OrdersScreen** | buyurtmalar ro'yxati, bosilsa tafsilotga o'tadi |
| **OrderDetailScreen** | tafsilot, holat bosqichlari, keyingi holatga o'tkazish, o'chirish |

Boshqa fayllar:
- `api.js` — webdagi bilan bir xil mantiq; manzil `EXPO_PUBLIC_API_URL` dan.
- `StatusBadge.js` — holat uchun rangli belgi (qayta ishlatiladigan komponent).
- `utils.js` — formatlash va ranglar (`colors`) bir joyda.
- Uslublar — `StyleSheet.create`.

> Telefonda ishlashi uchun `mobile/.env` da `EXPO_PUBLIC_API_URL=http://<kompyuter-IP>:3000/api` bo'lishi kerak (telefon uchun `localhost` — telefonning o'zi). Telefon va kompyuter bitta Wi-Fi da bo'ladi.

---

## 7. Bitta so'rovning to'liq yo'li (ustozga ko'rsatish uchun eng yaxshi misol)

**"Buyurtma berish" tugmasi bosilganda:**

1. `CartPage.handleOrder` → `createOrder({...})` (`api.js`)
2. `fetch('POST http://localhost:3000/api/orders', body: JSON)`
3. `server.js`: `cors` → `express.json()` → `/api/orders` → `order.routes.js`
4. `router.post('/', controller.create)` → `order.controller.js` `create`
5. `order.service.js` `create`: tekshiruv → narxni bazadan olish → jami hisoblash → `prisma.order.create`
6. Prisma SQL yozadi → `dev.db` (Order + OrderItem qatorlari)
7. Javob: `201` + buyurtma JSON → `navigate('/orders/' + order.id)`
8. Xato bo'lsa (masalan bo'sh ism): `throw httpError(400, ...)` → xato ushlagich → `{error: "..."}` → `catch` → ekranda qizil matn

---

## 8. Demo tartibi (3–4 daqiqa)

1. Backend ishga tushiring: `cd backend` → `npm run dev` → brauzerda `http://localhost:3000/api/menu` — JSON ko'rsating.
2. Web: `cd web` → `npm run dev` → `http://localhost:5173`.
3. Menyu → kategoriya almashtirish → 2–3 ta taomni savatga qo'shish.
4. Savat → son o'zgartirish → ism yozish → **buyurtma berish** → tafsilot ochiladi.
5. Buyurtmalar → holatni "Tayyorlanmoqda" → "Tayyor" ga o'tkazish. (Orqaga qaytarib bo'lmasligini aytib o'ting.)
6. Statistika sahifasi.
7. Xato ko'rsatish: bo'sh ism bilan buyurtma → backend xabari chiqadi (validatsiya ishlayotganini isbotlaydi).
8. Taom qo'shish/tahrirlash → buyurtmada bor taomni o'chirishga urinish → rad etiladi.
9. Mobil: Expo Go da ochib, xuddi shu buyurtmani web da ko'rsating (ikkala ilova bitta bazadan ishlayotganini isbotlaydi).
10. Postman: collection dan 1–2 ta so'rovni yuborib ko'rsating.

> Eslatma: `mashq-rejasi` loyihasi ham 3000/5173/8081 portlarini ishlatadi — demo vaqtida u o'chiq bo'lsin.

---

## 9. Ustoz berishi mumkin bo'lgan savollar va javoblar

**1. Nega 3 qatlam (route/controller/service)?**
Har qatlamning bitta vazifasi bor: route — manzil, controller — so'rov/javob, service — mantiq. Kod tartibli, o'zgartirish oson (masalan, summa hisobini o'zgartirsam faqat service ga tegaman).

**2. Nega jami summani backendda hisoblaysiz?**
Frontendga ishonib bo'lmaydi: foydalanuvchi so'rovni o'zgartirib narxni kamaytirishi mumkin. Backend narxni bazadan oladi va o'zi hisoblaydi.

**3. `OrderItem` nega kerak? Nega narxi alohida saqlanadi?**
Buyurtmada bir nechta taom bo'lgani uchun many-to-many bog'lanish kerak. Narx keyin o'zgarsa ham eski buyurtmalar summasi to'g'ri qolishi uchun buyurtma paytidagi narx saqlanadi.

**4. `onDelete: Cascade` nima?**
Buyurtma o'chirilsa, unga tegishli `OrderItem` qatorlari avtomatik o'chadi — "yetim" qatorlar qolmaydi.

**5. Nega taomni o'chirib bo'lmaydi, `available` bor?**
Buyurtmalarda ishlatilgan taomni o'chirsak, eski buyurtmalar buziladi. Shuning uchun uni faqat sotuvdan olamiz (`available: false`).

**6. `PUT` va `PATCH` farqi?**
`PUT` — resursni tahrirlash (taom), `PATCH` — faqat bir qismini o'zgartirish (buyurtmaning faqat holati).

**7. Status kodlari?**
`200` — OK, `201` — yaratildi, `400` — noto'g'ri so'rov (tekshiruv xatosi), `404` — topilmadi, `500` — server xatosi.

**8. CORS nima va nega kerak?**
Brauzer xavfsizlik uchun boshqa manzildan (`:5173` → `:3000`) so'rovni bloklaydi. `cors()` backendga bunga ruxsat berishni aytadi.

**9. `useEffect` nima uchun ishlatilgan?**
Sahifa ochilganda yoki bog'liq qiymat (`[status]`) o'zgarganda ma'lumot yuklash uchun. `[]` — faqat birinchi marta.

**10. Nega savat `App.jsx` da?**
Savat bir nechta sahifaga kerak (menyu, savat, sarlavhadagi son). Umumiy ota komponentda saqlab, `props` orqali beramiz ("state ni yuqoriga ko'tarish").

**11. Nega mobilda React Navigation ishlatilmadi?**
Ekranlar kam (4 ta), shuning uchun oddiy `useState` yetarli va kod darsdagi darajada sodda qoldi.

**12. `/stats` nega `/:id` dan oldin?**
Express yuqoridan pastga tekshiradi. Agar `/:id` birinchi bo'lsa, `/stats` dagi "stats" ni id deb oladi.

**13. Prisma nima?**
ORM: SQL yozmasdan `prisma.order.create(...)`, `findMany(...)` kabi funksiyalar bilan bazaga murojaat qilamiz. `schema.prisma` o'zgarsa, `migrate` bazani yangilaydi.

**14. Xatolar qanday boshqariladi?**
Service da `throw httpError(status, xabar)`; `server.js` oxiridagi xato ushlagich uni `{ error }` JSON ga aylantiradi; frontend `catch` da `err.message` ni ekranda ko'rsatadi.

**15. Nimani yaxshilash mumkin?** (o'zingiz ham aytsangiz yaxshi)
Foydalanuvchi autentifikatsiyasi (mijoz va administrator rollari), buyurtmani avtomatik yangilash (WebSocket), to'lov, taom rasmlari, testlar.

---

## 10. Ishga tushirish buyruqlari

```powershell
# Backend
cd D:\Claude-workspace\kafe-menyu\backend
npm install
npx prisma migrate dev
npm run db:seed
npm run dev

# Web (boshqa terminalda)
cd D:\Claude-workspace\kafe-menyu\web
npm install
npm run dev

# Mobil (boshqa terminalda)
cd D:\Claude-workspace\kafe-menyu\mobile
npm install
npx expo start
```
