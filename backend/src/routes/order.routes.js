const express = require('express');
const controller = require('../controllers/order.controller');

const router = express.Router();

// /stats ni /:id dan oldin yozamiz, aks holda "stats" id deb o'qiladi
router.get('/stats', controller.getStats);           // GET    /api/orders/stats
router.get('/', controller.getAll);                  // GET    /api/orders?status=tayyor
router.get('/:id', controller.getOne);               // GET    /api/orders/1
router.post('/', controller.create);                 // POST   /api/orders
router.patch('/:id/status', controller.updateStatus); // PATCH  /api/orders/1/status
router.delete('/:id', controller.remove);            // DELETE /api/orders/1

module.exports = router;
