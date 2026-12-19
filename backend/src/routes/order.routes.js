const express = require('express');
// Buyurtma route lari: manzil -> controller funksiyasi
const controller = require('../controllers/order.controller');

const router = express.Router();

// /stats ni /:id dan oldin yozamiz, aks holda "stats" id deb o'qiladi
router.get('/stats', controller.getStats);           // GET    /api/orders/stats
router.get('/', controller.getAll);                  // GET    /api/orders?status=tayyor
router.get('/:id', controller.getOne);               // GET    /api/orders/1
router.post('/', controller.create);                 // POST   /api/orders
router.patch('/:id/status', controller.updateStatus); // PATCH  /api/orders/1/status
router.delete('/:id', controller.remove);            // DELETE /api/orders/1

// Router server.js da /api/orders ga ulanadi
module.exports = router;
