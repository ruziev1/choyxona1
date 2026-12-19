# Tugma → kod xaritasi (himoyada ochib turing)

Format: **fayl : qator**. VS Code'da `Ctrl+P` bosib `MenuPage.jsx:104` deb yozsangiz, o'sha qatorga o'tadi.

## WEB (`web/src`)

### Yuqori panel — `App.jsx`
| Tugma | Kod |
|---|---|
| Choyxona (logo) | App.jsx:56 |
| Menyu | App.jsx:60 |
| Buyurtmalar | App.jsx:61 |
| Statistika | App.jsx:62 |
| Savat (soni bilan) | App.jsx:63 |

### Menyu — `pages/MenuPage.jsx`
| Tugma | Tugma qatori | Funksiya | Backend so'rovi |
|---|---|---|---|
| + Taom qo'shish | MenuPage.jsx:63 | Link | yo'q, forma ochiladi |
| Kategoriyalar | MenuPage.jsx:72 | setCategory | yo'q |
| Savatga | MenuPage.jsx:94 | addToCart (App.jsx:25) | yo'q |
| Tahrirlash | MenuPage.jsx:100 | Link | yo'q, forma ochiladi |
| Sotuvdan olish | MenuPage.jsx:101 | toggleAvailable | PUT /menu/:id (api.js:23) |
| O'chirish | MenuPage.jsx:104 | handleDelete | DELETE /menu/:id (api.js:25) |

### Savat — `pages/CartPage.jsx`
| Tugma | Tugma qatori | Funksiya | Backend so'rovi |
|---|---|---|---|
| − | CartPage.jsx:59 | changeQuantity (App.jsx:35) | yo'q |
| + | CartPage.jsx:61 | changeQuantity (App.jsx:35) | yo'q |
| Buyurtma berish | CartPage.jsx:82 (forma: 68) | handleOrder | POST /orders (api.js:30) |
| Savatni tozalash | CartPage.jsx:85 | clearCart | yo'q |

### Taom formasi — `pages/MenuFormPage.jsx`
| Tugma | Tugma qatori | Funksiya | Backend so'rovi |
|---|---|---|---|
| Saqlash / Qo'shish | MenuFormPage.jsx:99 (forma: 64) | handleSubmit | PUT yoki POST /menu |

### Buyurtmalar — `pages/OrdersPage.jsx`
| Tugma | Tugma qatori | Funksiya | Backend so'rovi |
|---|---|---|---|
| Hammasi / holat filtrlari | OrdersPage.jsx:40, 44 | setStatus | GET /orders (useEffect orqali) |
| Buyurtma qatori | OrdersPage.jsx:57 | Link | tafsilot ochiladi |
| → keyingi holat | OrdersPage.jsx:66 | nextStatus | PATCH /orders/:id/status |

### Tafsilot — `pages/OrderDetailPage.jsx`
| Tugma | Tugma qatori | Funksiya | Backend so'rovi |
|---|---|---|---|
| → keyingi holat | OrderDetailPage.jsx:77 | nextStatus | PATCH /orders/:id/status |
| O'chirish | OrderDetailPage.jsx:81 | handleDelete | DELETE /orders/:id |

## MOBIL (`mobile`)

### Pastki menyu — `App.js`
| Tugma | Kod |
|---|---|
| Menyu | App.js:90 |
| Savat | App.js:91–94 |
| Buyurtmalar | App.js:96–99 |
| ← (orqaga) | App.js:63 |

### Ekranlar — `src/screens`
| Tugma | Tugma qatori | Funksiya | Backend so'rovi |
|---|---|---|---|
| Kategoriyalar | MenuScreen.js:61 | setCategory | yo'q |
| + Savatga | MenuScreen.js:85 | addToCart (App.js:21) | yo'q |
| Pastga tortish (menyu) | MenuScreen.js:76 | loadMenu | GET /menu |
| − / + | CartScreen.js:67, 71 | changeQuantity (App.js:31) | yo'q |
| Buyurtma berish | CartScreen.js:98 | handleOrder | POST /orders |
| Savatni tozalash | CartScreen.js:101 | clearCart | yo'q |
| Buyurtma kartochkasi | OrdersScreen.js:41 | openOrder (App.js:40) | tafsilot ochiladi |
| Keyingi holat | OrderDetailScreen.js:80 | nextStatus | PATCH /orders/:id/status |
| O'chirish (so'rash) | OrderDetailScreen.js:99 | setConfirmDelete | yo'q |
| O'chirish (tasdiq) | OrderDetailScreen.js:90 | handleDelete | DELETE /orders/:id |

## Jadvalda yo'q tugma so'ralsa
1. VS Code'da `Ctrl+Shift+F`.
2. Tugmadagi **yozuvni** qidiring, masalan `Savatga`.
3. O'sha tegdagi `onClick` (mobilda `onPress`) dagi funksiya nomini ko'ring.
4. Funksiya ustida `F12` bosing, ta'rifiga o'tadi.
5. Ichidagi `await ...()` funksiyasi `api.js` dagi so'rov.
