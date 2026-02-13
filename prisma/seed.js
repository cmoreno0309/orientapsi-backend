// prisma/seed.js
require('dotenv').config();
const bcrypt = require('bcryptjs');

// Usar el mismo cliente configurado con el adaptador
const prisma = require('../src/utils/prisma');

async function main() {
  console.log('🌱 Seeding database...');

  // Limpiar datos existentes
  await prisma.notaSesion.deleteMany();
  await prisma.cita.deleteMany();
  await prisma.pago.deleteMany();
  await prisma.disponibilidad.deleteMany();
  await prisma.paciente.deleteMany();
  await prisma.psicologo.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('123456', 10);

  // Crear psicólogos
  const userPsi1 = await prisma.user.create({
    data: {
      email: 'ana.rojas@orientapsi.com',
      password: hashedPassword,
      role: 'PSICOLOGO'
    }
  });

  const psicologo1 = await prisma.psicologo.create({
    data: {
      userId: userPsi1.id,
      nombre: 'Ana María',
      apellidos: 'Rojas Pérez',
      telefono: '+51 987 654 321',
      universidad: 'Universidad Antonio Ruiz de Montoya',
      semestre: '9º semestre',
      especialidad: 'Psicología Clínica',
      descripcion: 'Especializada en TCC para ansiedad y estrés. Enfoque empático y práctico.',
      areas: ['Ansiedad', 'TCC', 'Estrés laboral', 'Mindfulness'],
      calificacion: 5.0,
      numResenas: 32,
      isActive: true,
      aceptaNuevosPacientes: true
    }
  });

  // Disponibilidad psicólogo 1
  const dias = [1, 2, 3, 4, 5]; // Lun-Vie
  for (const dia of dias) {
    await prisma.disponibilidad.create({
      data: {
        psicologoId: psicologo1.id,
        diaSemana: dia,
        horaInicio: '09:00',
        horaFin: '17:00'
      }
    });
  }

  const userPsi2 = await prisma.user.create({
    data: {
      email: 'luis.perez@orientapsi.com',
      password: hashedPassword,
      role: 'PSICOLOGO'
    }
  });

  const psicologo2 = await prisma.psicologo.create({
    data: {
      userId: userPsi2.id,
      nombre: 'Luis',
      apellidos: 'Pérez Santos',
      telefono: '+51 912 345 678',
      universidad: 'PUCP',
      semestre: '10º semestre',
      especialidad: 'Psicología Clínica',
      descripcion: 'Experiencia en ansiedad laboral y mindfulness. Enfoque humanista.',
      areas: ['Estrés laboral', 'Mindfulness', 'Autoestima', 'Relaciones'],
      calificacion: 4.8,
      numResenas: 28,
      isActive: true,
      aceptaNuevosPacientes: true
    }
  });

  // Crear paciente de prueba
  const userPaciente = await prisma.user.create({
    data: {
      email: 'carlos@email.com',
      password: hashedPassword,
      role: 'PACIENTE'
    }
  });

  const paciente = await prisma.paciente.create({
    data: {
      userId: userPaciente.id,
      nombre: 'Carlos',
      apellidos: 'Rodríguez García',
      fechaNacimiento: new Date('1996-03-15'),
      telefono: '+51 999 888 777',
      genero: 'masculino',
      rangoEdad: '18+',
      situaciones: ['ansiedad', 'autoestima'],
      motivoConsulta: 'Ansiedad constante relacionada con el trabajo',
      terapiaPrevia: false,
      medicacion: 'Ninguna',
      modalidad: 'ONLINE',
      psicologoId: psicologo1.id,
      sesionesCompradas: 8,
      sesionesCompletadas: 0
    }
  });

  // Crear cita de prueba
  const proximoLunes = new Date();
  proximoLunes.setDate(proximoLunes.getDate() + ((1 + 7 - proximoLunes.getDay()) % 7 || 7));
  proximoLunes.setHours(9, 0, 0, 0);

  await prisma.cita.create({
    data: {
      pacienteId: paciente.id,
      psicologoId: psicologo1.id,
      fecha: proximoLunes,
      horaInicio: '09:00',
      horaFin: '10:00',
      duracion: 60,
      numeroSesion: 1,
      estado: 'CONFIRMADA',
      modalidad: 'ONLINE'
    }
  });

  // Crear pago de prueba
  await prisma.pago.create({
    data: {
      pacienteId: paciente.id,
      monto: 30,
      tipo: 'SESION_INDIVIDUAL',
      estado: 'COMPLETADO',
      metodoPago: 'mercadopago'
    }
  });

  console.log('✅ Seed completado!');
  console.log('');
  console.log('📧 Usuarios de prueba:');
  console.log('   Psicólogo: ana.rojas@orientapsi.com / 123456');
  console.log('   Psicólogo: luis.perez@orientapsi.com / 123456');
  console.log('   Paciente:  carlos@email.com / 123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
