import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import MenuFormPage from './pages/MenuFormPage';
import StatsPage from './pages/StatsPage';

// Asosiy komponent: navigatsiya, route lar va savat holati shu yerda
function App() {
  // Savat: [{ id, name, price, quantity }]
  // Sahifa yangilansa ham yo'qolmasligi uchun localStorage dan o'qiymiz
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Savat o'zgarganda localStorage ga saqlaymiz
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Savatga qo'shish: bor bo'lsa sonini oshiramiz, yo'q bo'lsa yangi qator
  function addToCart(item) {
    const exists = cart.find((c) => c.id === item.id);
    if (exists) {
      setCart(cart.map((c) => (c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c)));
    } else {
      setCart([...cart, { id: item.id, name: item.name, price: item.price, quantity: 1 }]);
    }
  }

  // Sonini o'zgartirish: 0 ga tushsa savatdan olib tashlaymiz
  function changeQuantity(id, delta) {
    setCart(
      cart
        .map((c) => (c.id === id ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }

  // Savatni bo'shatish
  function clearCart() {
    setCart([]);
  }

  // Sarlavhadagi "Savat" yonida ko'rinadigan umumiy son
  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <BrowserRouter>
      {/* Yuqori menyu */}
      <header className="header">
        <div className="container header-inner">
          <NavLink to="/" className="logo">
            Choyxona<span>.</span>
          </NavLink>
          <nav className="nav">
            <NavLink to="/" end>Menyu</NavLink>
            <NavLink to="/orders">Buyurtmalar</NavLink>
            <NavLink to="/stats">Statistika</NavLink>
            <NavLink to="/cart" className="cart-link">
              Savat {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="container">
        {/* Manzilga qarab kerakli sahifa ochiladi */}
        <Routes>
          <Route path="/" element={<MenuPage cart={cart} addToCart={addToCart} />} />
          <Route
            path="/cart"
            element={<CartPage cart={cart} changeQuantity={changeQuantity} clearCart={clearCart} />}
          />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
          <Route path="/menu/new" element={<MenuFormPage />} />
          <Route path="/menu/:id/edit" element={<MenuFormPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="*" element={<p className="empty">Sahifa topilmadi</p>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
