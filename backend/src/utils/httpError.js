// Status kodli xato yaratish uchun kichik yordamchi
// Masalan: throw httpError(404, 'Taom topilmadi')
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

module.exports = httpError;
