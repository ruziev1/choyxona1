const express = require('express');
const controller = require('../controllers/menu.controller');

const router = express.Router();

router.get('/', controller.getAll);        // GET    /api/menu?category=Ichimliklar
router.get('/:id', controller.getOne);     // GET    /api/menu/1
router.post('/', controller.create);       // POST   /api/menu
router.put('/:id', controller.update);     // PUT    /api/menu/1
router.delete('/:id', controller.remove);  // DELETE /api/menu/1

module.exports = router;
