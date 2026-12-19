import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getOrder, updateOrderStatus, deleteOrder } from '../api';
import { formatPrice, formatDate, STATUS_LABELS, NEXT_STATUS } from '../utils';

// Bitta buyurtma tafsiloti sahifasi
function OrderDetailPage() {
  const { id } = useParams(); // manzildagi :id
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  // Sahifa ochilganda buyurtmani id bo'yicha yuklaymiz
  useEffect(() => {
    getOrder(id).then(setOrder).catch((err) => setError(err.message));
  }, [id]);

  // Keyingi holatga o'tkazish
  async function nextStatus() {
    setOrder(await updateOrderStatus(order.id, NEXT_STATUS[order.status]));
  }

  // O'chirib, ro'yxatga qaytish
  async function handleDelete() {
    if (!confirm("Buyurtma o'chirilsinmi?")) return;
    await deleteOrder(order.id);
    navigate('/orders');
  }

  if (error) return <p className="error">{error}</p>;
  if (!order) return <p className="empty">Yuklanmoqda...</p>;

  // Holat bosqichlari va hozirgi bosqich raqami
  const steps = Object.keys(STATUS_LABELS);
  const current = steps.indexOf(order.status);

  return (
    <>
      <Link to="/orders" className="back">← Buyurtmalar</Link>
      <div className="page-head">
        <div>
          <h1>Buyurtma #{order.id}</h1>
          <p className="muted">{order.customerName} · {formatDate(order.createdAt)}</p>
        </div>
        <span className={`status status-${order.status}`}>{STATUS_LABELS[order.status]}</span>
      </div>

      {/* Holat bosqichlari */}
      <div className="steps">
        {steps.map((s, i) => (
          <div key={s} className={i <= current ? 'step done' : 'step'}>
            <span>{i + 1}</span>
            {STATUS_LABELS[s]}
          </div>
        ))}
      </div>

      <div className="panel">
        {order.items.map((item) => (
          <div key={item.id} className="cart-row">
            <div>
              <strong>{item.menuItem.name}</strong>
              <p className="muted small">{formatPrice(item.price)} × {item.quantity}</p>
            </div>
            <strong className="row-sum">{formatPrice(item.price * item.quantity)}</strong>
          </div>
        ))}
        <div className="total">
          <span>Jami</span>
          <strong>{formatPrice(order.total)}</strong>
        </div>
      </div>

      {/* Amal tugmalari */}
      <div className="actions">
        {NEXT_STATUS[order.status] && (
          <button className="btn" onClick={nextStatus}>
            → {STATUS_LABELS[NEXT_STATUS[order.status]]}
          </button>
        )}
        <button className="btn btn-danger" onClick={handleDelete}>O'chirish</button>
      </div>
    </>
  );
}

export default OrderDetailPage;
