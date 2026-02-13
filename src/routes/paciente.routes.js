const express = require('express');
const router = express.Router();
const pacienteController = require('../controllers/paciente.controller');
const { auth, requireRole } = require('../middlewares/auth.middleware');

// Públicas
router.post('/screening', pacienteController.validateScreening);
router.post('/', pacienteController.createPaciente);

// Protegidas (solo pacientes)
router.get('/me', auth, requireRole('PACIENTE'), pacienteController.getMyProfile);
router.get('/me/citas', auth, requireRole('PACIENTE'), pacienteController.getMyCitas);

module.exports = router;
