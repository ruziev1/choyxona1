import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOrders, updateOrderStatus } from '../api';
import { formatPrice, formatDate, STATUS_LABELS, NEXT_STATUS } from '../utils';

// Buyurtmalar ro'yxati sahifasi
function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState(''); // '' = hammasi
  const [error, setError] = useState('');

  // Tanlangan holat bo'yicha buyurtmalarni yuklash
  async function loadOrders() {
    try {
      setOrders(await getOrders(status));
    } catch (err) {
      setError(err.message);
    }
  }

  // Filtr o'zgarganda qayta yuklaymiz
  useEffect(() => {
    loadOrders();
  }, [status]);

  // Buyurtmani keyingi holatga o'tkazish
  async function nextStatus(order) {
    await updateOrderStatus(order.id, NEXT_STATUS[order.status]);
    loadOrders();
  }

  return (
    <>
      <div className="page-head">
        <h1>Buyurtmalar</h1>
      </div>

      {/* Holat bo'yicha filtr */}
      <div className="tabs">
        <button className={status === '' ? 'tab active' : 'tab'} onClick={() => setStatus('')}>
          Hammasi
        </button>
        {Object.keys(STATUS_LABELS).map((s) => (
          <button key={s} className={status === s ? 'tab active' : 'tab'} onClick={() => setStatus(s)}>
            {STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {orders.length === 0 && <p className="empty">Buyurtmalar yo'q</p>}

      {/* Har bir buyurtma bitta qator */}
      <div className="panel">
        {orders.map((o) => (
          <div key={o.id} className="order-row">
            <Link to={`/orders/${o.id}`} className="order-main">
              <strong>#{o.id} · {o.customerName}</strong>
              <span className="muted small">
                {formatDate(o.createdAt)} · {o.items.map((i) => `${i.menuItem.name} ×${i.quantity}`).join(', ')}
              </span>
            </Link>
            <span className={`status status-${o.status}`}>{STATUS_LABELS[o.status]}</span>
            <strong className="row-sum">{formatPrice(o.total)}</strong>
            {NEXT_STATUS[o.status] ? (
              <button className="btn btn-small" onClick={() => nextStatus(o)}>
                → {STATUS_LABELS[NEXT_STATUS[o.status]]}
              </button>
            ) : (
              <span className="btn-small-placeholder" />
            )}
          </div>
        ))}
      </div>
    </>
  );
}

export default OrdersPage;
