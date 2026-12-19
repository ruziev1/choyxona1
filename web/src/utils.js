// 35000 -> "35 000 so'm"
export function formatPrice(sum) {
  return sum.toLocaleString('ru-RU').replace(/,/g, ' ') + " so'm";
}

// Sanani "kun.oy soat:daqiqa" ko'rinishiga o'tkazadi
export function formatDate(date) {
  return new Date(date).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Holatlar: backend dagi qiymat -> ekranda ko'rinadigan nom
export const STATUS_LABELS = {
  qabul_qilindi: 'Qabul qilindi',
  tayyorlanmoqda: 'Tayyorlanmoqda',
  tayyor: 'Tayyor',
};

// Keyingi holat (tugma uchun)
export const NEXT_STATUS = {
  qabul_qilindi: 'tayyorlanmoqda',
  tayyorlanmoqda: 'tayyor',
};
