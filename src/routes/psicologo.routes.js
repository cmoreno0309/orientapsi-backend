const express = require('express');
const router = express.Router();
const psicologoController = require('../controllers/psicologo.controller');
const { auth, requireRole } = require('../middlewares/auth.middleware');

// Públicas
router.get('/', psicologoController.getPsicologos);
router.get('/:id', psicologoController.getPsicologoById);

// Protegidas (solo psicólogos)
router.get('/me/profile', auth, requireRole('PSICOLOGO'), psicologoController.getMyProfile);
router.put('/me/profile', auth, requireRole('PSICOLOGO'), psicologoController.updateMyProfile);
router.get('/me/pacientes', auth, requireRole('PSICOLOGO'), psicologoController.getMyPacientes);
router.get('/me/citas', auth, requireRole('PSICOLOGO'), psicologoController.getMyCitas);
router.get('/me/stats', auth, requireRole('PSICOLOGO'), psicologoController.getMyStats);

module.exports = router;
