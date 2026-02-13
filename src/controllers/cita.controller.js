const prisma = require('../utils/prisma');

// POST /api/v1/citas
const createCita = async (req, res, next) => {
  try {
    const { pacienteId, psicologoId, fecha, horaInicio, horaFin, modalidad } = req.body;

    if (!pacienteId || !psicologoId || !fecha || !horaInicio) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Faltan campos requeridos.' }
      });
    }

    // Obtener número de sesión
    const citasPrevias = await prisma.cita.count({
      where: { pacienteId, psicologoId }
    });

    const cita = await prisma.cita.create({
      data: {
        pacienteId,
        psicologoId,
        fecha: new Date(fecha),
        horaInicio,
        horaFin: horaFin || calcularHoraFin(horaInicio),
        duracion: 60,
        numeroSesion: citasPrevias + 1,
        estado: 'PENDIENTE',
        modalidad: modalidad || 'ONLINE'
      },
      include: {
        paciente: { select: { id: true, nombre: true, apellidos: true } },
        psicologo: { select: { id: true, nombre: true, apellidos: true } }
      }
    });

    res.status(201).json({ success: true, data: cita });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/citas/:id
const getCitaById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cita = await prisma.cita.findUnique({
      where: { id },
      include: {
        paciente: { select: { id: true, nombre: true, apellidos: true, telefono: true } },
        psicologo: { select: { id: true, nombre: true, apellidos: true } },
        notaSesion: true
      }
    });

    if (!cita) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Cita no encontrada.' }
      });
    }

    res.json({ success: true, data: cita });
  } catch (error) {
    next(error);
  }
};

// PUT /api/v1/citas/:id
const updateCita = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fecha, horaInicio, horaFin, estado, linkMeet, notas } = req.body;

    const cita = await prisma.cita.update({
      where: { id },
      data: {
        ...(fecha && { fecha: new Date(fecha) }),
        ...(horaInicio && { horaInicio }),
        ...(horaFin && { horaFin }),
        ...(estado && { estado }),
        ...(linkMeet !== undefined && { linkMeet }),
        ...(notas !== undefined && { notas })
      }
    });

    res.json({ success: true, data: cita });
  } catch (error) {
    next(error);
  }
};

// PUT /api/v1/citas/:id/estado
const updateEstado = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const validEstados = ['PENDIENTE', 'CONFIRMADA', 'COMPLETADA', 'CANCELADA', 'NO_ASISTIO'];
    if (!validEstados.includes(estado)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_STATUS', message: 'Estado no válido.' }
      });
    }

    const cita = await prisma.cita.update({
      where: { id },
      data: { estado }
    });

    // Si se completó, actualizar sesiones del paciente
    if (estado === 'COMPLETADA') {
      await prisma.paciente.update({
        where: { id: cita.pacienteId },
        data: { sesionesCompletadas: { increment: 1 } }
      });
    }

    res.json({ success: true, data: cita });
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/citas/:id/notas
const addNotaSesion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { observaciones, estadoEmocional, temasAbordados, tecnicasUsadas, tareas, notasPrivadas } = req.body;

    // Obtener la cita y el psicólogo
    const cita = await prisma.cita.findUnique({ where: { id } });
    
    if (!cita) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Cita no encontrada.' }
      });
    }

    const nota = await prisma.notaSesion.upsert({
      where: { citaId: id },
      update: {
        observaciones,
        estadoEmocional,
        temasAbordados: temasAbordados || [],
        tecnicasUsadas: tecnicasUsadas || [],
        tareas,
        notasPrivadas
      },
      create: {
        citaId: id,
        psicologoId: cita.psicologoId,
        observaciones,
        estadoEmocional,
        temasAbordados: temasAbordados || [],
        tecnicasUsadas: tecnicasUsadas || [],
        tareas,
        notasPrivadas
      }
    });

    res.json({ success: true, data: nota });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/citas/:id
const deleteCita = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.cita.delete({ where: { id } });

    res.json({ success: true, message: 'Cita eliminada.' });
  } catch (error) {
    next(error);
  }
};

// Helper
function calcularHoraFin(horaInicio) {
  const [h, m] = horaInicio.split(':').map(Number);
  const finH = h + 1;
  return `${finH.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

module.exports = {
  createCita,
  getCitaById,
  updateCita,
  updateEstado,
  addNotaSesion,
  deleteCita
};
