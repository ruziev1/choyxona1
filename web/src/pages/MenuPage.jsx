import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMenu, deleteMenuItem, updateMenuItem } from '../api';
import { formatPrice } from '../utils';

// Menyu sahifasi: taomlar, kategoriya filtri, savatga qo'shish
function MenuPage({ cart, addToCart }) {
  const [menu, setMenu] = useState([]);
  const [category, setCategory] = useState('Hammasi');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Backenddan menyuni olish
  async function loadMenu() {
    try {
      setMenu(await getMenu());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Sahifa ochilganda menyuni yuklaymiz
  useEffect(() => {
    loadMenu();
  }, []);

  // Tasdiq so'rab taomni o'chirish
  async function handleDelete(item) {
    if (!confirm(`"${item.name}" o'chirilsinmi?`)) return;
    try {
      await deleteMenuItem(item.id);
      loadMenu();
    } catch (err) {
      alert(err.message); // masalan: taom buyurtmalarda bor
    }
  }

  // Sotuvdan olish yoki qaytarish
  async function toggleAvailable(item) {
    await updateMenuItem(item.id, { available: !item.available });
    loadMenu();
  }

  // Menyudagi kategoriyalar ro'yxati (takrorlanmasin)
  const categories = ['Hammasi', ...new Set(menu.map((m) => m.category))];
  const shown = category === 'Hammasi' ? menu : menu.filter((m) => m.category === category);

  // Shu taom savatda nechta ekanini topadi
  const inCart = (id) => cart.find((c) => c.id === id)?.quantity || 0;

  if (loading) return <p className="empty">Yuklanmoqda...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Menyu</h1>
          <p className="muted">Taomni tanlang va savatga qo'shing</p>
        </div>
        <Link to="/menu/new" className="btn btn-outline">+ Taom qo'shish</Link>
      </div>

      {/* Kategoriya tugmalari */}
      <div className="tabs">
        {categories.map((c) => (
          <button
            key={c}
            className={c === category ? 'tab active' : 'tab'}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Taom kartochkalari */}
      <div className="grid">
        {shown.map((item) => (
          <div key={item.id} className={item.available ? 'card' : 'card card-off'}>
            <div className="card-top">
              <span className="chip">{item.category}</span>
              {!item.available && <span className="chip chip-off">Sotuvda yo'q</span>}
            </div>
            <h3>{item.name}</h3>
            <p className="muted small">{item.description || ' '}</p>
            <div className="card-bottom">
              <strong className="price">{formatPrice(item.price)}</strong>
              <button
                className="btn"
                disabled={!item.available}
                onClick={() => addToCart(item)}
              >
                {inCart(item.id) ? `Savatda: ${inCart(item.id)}` : "Savatga"}
              </button>
            </div>
            <div className="card-admin">
              <Link to={`/menu/${item.id}/edit`}>Tahrirlash</Link>
              <button className="link" onClick={() => toggleAvailable(item)}>
                {item.available ? 'Sotuvdan olish' : 'Sotuvga qaytarish'}
              </button>
              <button className="link danger" onClick={() => handleDelete(item)}>O'chirish</button>
            </div>
          </div>
        ))}
      </div>
      {shown.length === 0 && <p className="empty">Bu kategoriyada taom yo'q</p>}
    </>
  );
}

export default MenuPage;
