import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getMenuItem, createMenuItem, updateMenuItem } from '../api';

// Bitta forma ikki ish uchun: /menu/new — qo'shish, /menu/:id/edit — tahrirlash
function MenuFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  // Formadagi barcha maydonlar bitta state da
  const [form, setForm] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    available: true,
  });
  const [error, setError] = useState('');

  // Tahrirlashda eski ma'lumotni formaga to'ldiramiz
  useEffect(() => {
    if (isEdit) {
      getMenuItem(id)
        .then((item) => setForm({ ...item, description: item.description || '' }))
        .catch((err) => setError(err.message));
    }
  }, [id]);

  // Istalgan maydon o'zgarsa, name atributi bo'yicha yangilaymiz
  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  }

  // Saqlash: tahrirlashda PUT, yangi taomda POST
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const data = {
      name: form.name,
      category: form.category,
      price: Number(form.price),
      description: form.description,
      available: form.available,
    };
    try {
      if (isEdit) {
        await updateMenuItem(id, data);
      } else {
        await createMenuItem(data);
      }
      navigate('/');
    } catch (err) {
      setError(err.message); // backend tekshiruvi xabari
    }
  }

  return (
    <>
      <Link to="/" className="back">← Menyu</Link>
      <h1>{isEdit ? 'Taomni tahrirlash' : "Yangi taom qo'shish"}</h1>

      <form className="panel form" onSubmit={handleSubmit}>
        <label>
          Nomi
          <input name="name" value={form.name} onChange={handleChange} placeholder="Masalan: Somsa" />
        </label>
        <label>
          Kategoriya
          <input
            name="category"
            value={form.category}
            onChange={handleChange}
            list="categories"
            placeholder="Taomlar, Ichimliklar..."
          />
          <datalist id="categories">
            <option value="Taomlar" />
            <option value="Salatlar" />
            <option value="Ichimliklar" />
            <option value="Shirinliklar" />
          </datalist>
        </label>
        <label>
          Narxi (so'm)
          <input name="price" type="number" value={form.price} onChange={handleChange} />
        </label>
        <label>
          Tavsif
          <textarea name="description" value={form.description} onChange={handleChange} rows="3" />
        </label>
        <label className="check">
          <input name="available" type="checkbox" checked={form.available} onChange={handleChange} />
          Sotuvda bor
        </label>

        {error && <p className="error">{error}</p>}
        <button className="btn">{isEdit ? 'Saqlash' : "Qo'shish"}</button>
      </form>
    </>
  );
}

export default MenuFormPage;
