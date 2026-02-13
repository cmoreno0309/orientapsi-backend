const prisma = require('../utils/prisma');

// GET /api/v1/psicologos - Listar psicólogos disponibles
const getPsicologos = async (req, res, next) => {
  try {
    const { area, disponible } = req.query;

    const where = {
      isActive: true,
      aceptaNuevosPacientes: true
    };

    if (area) {
      where.areas = { has: area };
    }

    const psicologos = await prisma.psicologo.findMany({
      where,
      select: {
        id: true,
        nombre: true,
        apellidos: true,
        universidad: true,
        semestre: true,
        especialidad: true,
        descripcion: true,
        areas: true,
        foto: true,
        calificacion: true,
        numResenas: true
      },
      orderBy: { calificacion: 'desc' }
    });

    res.json({ success: true, data: psicologos });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/psicologos/:id
const getPsicologoById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const psicologo = await prisma.psicologo.findUnique({
      where: { id },
      include: {
        disponibilidad: true
      }
    });

    if (!psicologo) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Psicólogo no encontrado.' }
      });
    }

    res.json({ success: true, data: psicologo });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/psicologos/me - Perfil del psicólogo logueado
const getMyProfile = async (req, res, next) => {
  try {
    const psicologo = await prisma.psicologo.findUnique({
      where: { userId: req.user.id },
      include: { disponibilidad: true }
    });

    if (!psicologo) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Perfil no encontrado.' }
      });
    }

    res.json({ success: true, data: psicologo });
  } catch (error) {
    next(error);
  }
};

// PUT /api/v1/psicologos/me
const updateMyProfile = async (req, res, next) => {
  try {
    const { descripcion, areas, aceptaNuevosPacientes } = req.body;

    const psicologo = await prisma.psicologo.update({
      where: { userId: req.user.id },
      data: {
        ...(descripcion !== undefined && { descripcion }),
        ...(areas !== undefined && { areas }),
        ...(aceptaNuevosPacientes !== undefined && { aceptaNuevosPacientes })
      }
    });

    res.json({ success: true, data: psicologo });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/psicologos/me/pacientes
const getMyPacientes = async (req, res, next) => {
  try {
    const psicologo = await prisma.psicologo.findUnique({ where: { userId: req.user.id } });

    if (!psicologo) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Psicólogo no encontrado.' }
      });
    }

    const pacientes = await prisma.paciente.findMany({
      where: { psicologoId: psicologo.id },
      select: {
        id: true,
        nombre: true,
        apellidos: true,
        telefono: true,
        modalidad: true,
        sesionesCompradas: true,
        sesionesCompletadas: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: pacientes });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/psicologos/me/citas
const getMyCitas = async (req, res, next) => {
  try {
    const psicologo = await prisma.psicologo.findUnique({ where: { userId: req.user.id } });

    if (!psicologo) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Psicólogo no encontrado.' }
      });
    }

    const { estado, fecha } = req.query;
    const where = { psicologoId: psicologo.id };

    if (estado) where.estado = estado;
    if (fecha) {
      const startDate = new Date(fecha);
      const endDate = new Date(fecha);
      endDate.setDate(endDate.getDate() + 1);
      where.fecha = { gte: startDate, lt: endDate };
    }

    const citas = await prisma.cita.findMany({
      where,
      include: {
        paciente: { select: { id: true, nombre: true, apellidos: true, telefono: true } }
      },
      orderBy: { fecha: 'asc' }
    });

    res.json({ success: true, data: citas });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/psicologos/me/stats
const getMyStats = async (req, res, next) => {
  try {
    const psicologo = await prisma.psicologo.findUnique({ where: { userId: req.user.id } });

    if (!psicologo) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Psicólogo no encontrado.' }
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [pacientesActivos, citasHoy, citasSemana] = await Promise.all([
      prisma.paciente.count({ where: { psicologoId: psicologo.id } }),
      prisma.cita.count({
        where: { psicologoId: psicologo.id, fecha: { gte: today, lt: tomorrow } }
      }),
      prisma.cita.count({
        where: { psicologoId: psicologo.id, fecha: { gte: today } }
      })
    ]);

    res.json({
      success: true,
      data: { pacientesActivos, citasHoy, citasSemana }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPsicologos,
  getPsicologoById,
  getMyProfile,
  updateMyProfile,
  getMyPacientes,
  getMyCitas,
  getMyStats
};

