const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/v1/pacientes/screening
const validateScreening = async (req, res, next) => {
  try {
    const { edad, seguridad } = req.body;

    if (edad === 'menor12') {
      return res.json({
        success: true,
        data: {
          apto: false,
          derivacion: 'menor',
          mensaje: 'Servicio para mayores de 12 años.'
        }
      });
    }

    if (seguridad === 'si') {
      return res.json({
        success: true,
        data: {
          apto: false,
          derivacion: 'crisis',
          mensaje: 'Necesitas atención de emergencia.',
          recursos: [
            { nombre: 'Línea 113', telefono: '113' },
            { nombre: 'Línea de Ayuda', telefono: '(01) 284-2266' }
          ]
        }
      });
    }

    res.json({
      success: true,
      data: {
        apto: true,
        requiereTutor: edad === '12-17',
        mensaje: 'Puedes continuar.'
      }
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/pacientes
const createPaciente = async (req, res, next) => {
  try {
    const {
      email, password, nombre, apellidos, fechaNacimiento, telefono,
      genero, rangoEdad, situaciones, tutorNombre, tutorTelefono,
      tutorEmail, tutorRelacion, motivoConsulta, terapiaPrevia,
      medicacion, modalidad, psicologoId
    } = req.body;

    if (!email || !password || !nombre || !apellidos || !fechaNacimiento || !telefono) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Faltan campos requeridos.' }
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: { code: 'EMAIL_EXISTS', message: 'Email ya registrado.' }
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { email: email.toLowerCase(), password: hashedPassword, role: 'PACIENTE' }
      });

      const paciente = await tx.paciente.create({
        data: {
          userId: user.id,
          nombre,
          apellidos,
          fechaNacimiento: new Date(fechaNacimiento),
          telefono,
          genero,
          rangoEdad: rangoEdad || '18+',
          situaciones: situaciones || [],
          tutorNombre,
          tutorTelefono,
          tutorEmail,
          tutorRelacion,
          motivoConsulta: motivoConsulta || '',
          terapiaPrevia: terapiaPrevia || false,
          medicacion: medicacion || 'Ninguna',
          modalidad: modalidad || 'ONLINE',
          psicologoId,
          sesionesCompradas: 1,
          sesionesCompletadas: 0
        }
      });

      return { user, paciente };
    });

    const token = generateToken(result.user.id);

    res.status(201).json({
      success: true,
      data: {
        user: { id: result.user.id, email: result.user.email, role: 'PACIENTE', nombre },
        paciente: result.paciente,
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/pacientes/me
const getMyProfile = async (req, res, next) => {
  try {
    const paciente = await prisma.paciente.findUnique({
      where: { userId: req.user.id },
      include: {
        psicologo: { select: { id: true, nombre: true, apellidos: true, foto: true, especialidad: true } }
      }
    });

    if (!paciente) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Perfil no encontrado.' }
      });
    }

    res.json({ success: true, data: paciente });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/pacientes/me/citas
const getMyCitas = async (req, res, next) => {
  try {
    const paciente = await prisma.paciente.findUnique({ where: { userId: req.user.id } });
    
    if (!paciente) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Paciente no encontrado.' }
      });
    }

    const citas = await prisma.cita.findMany({
      where: { pacienteId: paciente.id },
      include: { psicologo: { select: { id: true, nombre: true, apellidos: true, foto: true } } },
      orderBy: { fecha: 'asc' }
    });

    res.json({ success: true, data: citas });
  } catch (error) {
    next(error);
  }
};

module.exports = { validateScreening, createPaciente, getMyProfile, getMyCitas };
