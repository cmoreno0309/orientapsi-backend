process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

// Crear pool de conexión
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  ssl: {
      rejectUnauthorized: false // Esto permite certificados autofirmados
  }
});

// Crear adaptador
const adapter = new PrismaPg(pool);

// Crear cliente con adaptador
const prisma = new PrismaClient({ adapter });

module.exports = prisma;
