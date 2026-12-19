const express = require('express');
// Menyu route lari: manzil -> controller funksiyasi (CRUD)
const controller = require('../controllers/menu.controller');

const router = express.Router();

router.get('/', controller.getAll);        // GET    /api/menu?category=Ichimliklar
router.get('/:id', controller.getOne);     // GET    /api/menu/1
router.post('/', controller.create);       // POST   /api/menu
router.put('/:id', controller.update);     // PUT    /api/menu/1
router.delete('/:id', controller.remove);  // DELETE /api/menu/1

// Router server.js da /api/menu ga ulanadi
module.exports = router;
