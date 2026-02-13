const express = require('express');
const router = express.Router();
const citaController = require('../controllers/cita.controller');
const { auth } = require('../middlewares/auth.middleware');

// Todas protegidas
router.post('/', auth, citaController.createCita);
router.get('/:id', auth, citaController.getCitaById);
router.put('/:id', auth, citaController.updateCita);
router.put('/:id/estado', auth, citaController.updateEstado);
router.post('/:id/notas', auth, citaController.addNotaSesion);
router.delete('/:id', auth, citaController.deleteCita);

module.exports = router;
