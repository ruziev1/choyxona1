import { useEffect, useState } from 'react';
import { getStats } from '../api';
import { formatPrice, STATUS_LABELS } from '../utils';

// Statistika sahifasi
function StatsPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  // Sahifa ochilganda statistikani yuklaymiz
  useEffect(() => {
    getStats().then(setStats).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p className="empty">Yuklanmoqda...</p>;

  // Eng ko'p sotilgan taom = 100% uzunlik, qolganlari unga nisbatan
  const max = stats.topItems[0]?.quantity || 1;

  return (
    <>
      <h1>Statistika</h1>

      {/* Asosiy ko'rsatkichlar */}
      <div className="stat-grid">
        <div className="stat">
          <span className="muted small">Jami buyurtmalar</span>
          <strong>{stats.totalOrders}</strong>
        </div>
        <div className="stat">
          <span className="muted small">Jami tushum</span>
          <strong>{formatPrice(stats.totalRevenue)}</strong>
        </div>
        <div className="stat">
          <span className="muted small">O'rtacha chek</span>
          <strong>{formatPrice(stats.averageCheck)}</strong>
        </div>
        <div className="stat">
          <span className="muted small">Bugun</span>
          <strong>{stats.todayOrders} ta · {formatPrice(stats.todayRevenue)}</strong>
        </div>
      </div>

      {/* Holatlar va eng ko'p sotilgan taomlar */}
      <div className="two-col">
        <div className="panel">
          <h3>Holatlar bo'yicha</h3>
          {Object.entries(stats.byStatus).map(([s, count]) => (
            <div key={s} className="line">
              <span className={`status status-${s}`}>{STATUS_LABELS[s]}</span>
              <strong>{count}</strong>
            </div>
          ))}
        </div>

        <div className="panel">
          <h3>Eng ko'p sotilgan taomlar</h3>
          {stats.topItems.length === 0 && <p className="muted">Hali buyurtma yo'q</p>}
          {stats.topItems.map((t) => (
            <div key={t.menuItemId} className="bar-row">
              <span>{t.name}</span>
              <div className="bar">
                <div style={{ width: `${(t.quantity / max) * 100}%` }} />
              </div>
              <strong>{t.quantity}</strong>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default StatsPage;
