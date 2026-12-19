// 35000 -> "35 000 so'm"
export function formatPrice(sum) {
  return String(sum).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
}

// Sanani "kun.oy soat:daqiqa" ko'rinishiga o'tkazadi
export function formatDate(date) {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Holatlarning ekrandagi nomlari
export const STATUS_LABELS = {
  qabul_qilindi: 'Qabul qilindi',
  tayyorlanmoqda: 'Tayyorlanmoqda',
  tayyor: 'Tayyor',
};

// Keyingi holat
export const NEXT_STATUS = {
  qabul_qilindi: 'tayyorlanmoqda',
  tayyorlanmoqda: 'tayyor',
};

// Ranglar bir joyda
export const colors = {
  bg: '#f7f2ea',
  panel: '#fffdf9',
  ink: '#2b2420',
  muted: '#7a6e65',
  line: '#e8dfd2',
  brand: '#2f5d50',
  accent: '#c8693e',
  danger: '#b3402f',
};

// Holat yorliqlari ranglari
export const STATUS_COLORS = {
  qabul_qilindi: { bg: '#fdf0d9', text: '#9a6a12' },
  tayyorlanmoqda: { bg: '#e3edf9', text: '#2f5d8a' },
  tayyor: { bg: '#dff0e6', text: '#2f6b4a' },
};
