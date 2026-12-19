import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createOrder } from '../api';
import { formatPrice } from '../utils';

// Savat sahifasi: miqdorni o'zgartirish va buyurtma berish
function CartPage({ cart, changeQuantity, clearCart }) {
  const [customerName, setCustomerName] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  // Ekranda ko'rsatish uchun taxminiy jami.
  // Haqiqiy jami summani backend (order.service.js) bazadagi narxlar bo'yicha hisoblaydi.
  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  // Buyurtmani backendga yuborish (faqat id va miqdor, narx yuborilmaydi)
  async function handleOrder(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const order = await createOrder({
        customerName,
        items: cart.map((c) => ({ menuItemId: c.id, quantity: c.quantity })),
      });
      clearCart();
      navigate(`/orders/${order.id}`); // buyurtma tafsilotiga o'tamiz
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  // Savat bo'sh bo'lsa alohida ko'rinish
  if (cart.length === 0) {
    return (
      <div className="empty">
        <h1>Savat bo'sh</h1>
        <p className="muted">Menyudan biror taom tanlang</p>
        <Link to="/" className="btn">Menyuga o'tish</Link>
      </div>
    );
  }

  return (
    <>
      <h1>Savat</h1>
      <div className="cart-layout">
        <div className="panel">
          {cart.map((c) => (
            <div key={c.id} className="cart-row">
              <div>
                <strong>{c.name}</strong>
                <p className="muted small">{formatPrice(c.price)}</p>
              </div>
              <div className="qty">
                <button onClick={() => changeQuantity(c.id, -1)}>−</button>
                <span>{c.quantity}</span>
                <button onClick={() => changeQuantity(c.id, 1)}>+</button>
              </div>
              <strong className="row-sum">{formatPrice(c.price * c.quantity)}</strong>
            </div>
          ))}
        </div>

        <form className="panel summary" onSubmit={handleOrder}>
          <div className="total">
            <span>Jami</span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <label>
            Ismingiz
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Masalan: Ali"
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-block" disabled={sending}>
            {sending ? 'Yuborilmoqda...' : 'Buyurtma berish'}
          </button>
          <button type="button" className="link" onClick={clearCart}>Savatni tozalash</button>
        </form>
      </div>
    </>
  );
}

export default CartPage;
