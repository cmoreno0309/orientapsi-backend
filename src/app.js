require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Importar rutas
const authRoutes = require('./routes/auth.routes');
const pacienteRoutes = require('./routes/paciente.routes');
const psicologoRoutes = require('./routes/psicologo.routes');
const citaRoutes = require('./routes/cita.routes');

const app = express();

// Middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:4200',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ruta base
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🧠 OrientaPsi API v1.0',
    endpoints: {
      auth: '/api/v1/auth',
      pacientes: '/api/v1/pacientes',
      psicologos: '/api/v1/psicologos',
      citas: '/api/v1/citas'
    }
  });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/pacientes', pacienteRoutes);
app.use('/api/v1/psicologos', psicologoRoutes);
app.use('/api/v1/citas', citaRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: `Ruta no encontrada: ${req.originalUrl}` }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  res.status(err.statusCode || 500).json({
    success: false,
    error: { code: err.code || 'SERVER_ERROR', message: err.message || 'Error interno' }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor en http://localhost:${PORT}`);
});

module.exports = app;
