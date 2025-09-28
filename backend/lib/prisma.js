// File: backend/lib/prisma.js
const { PrismaClient } = require('@prisma/client');

// This single instance will be shared across the entire application
const prisma = new PrismaClient();

module.exports = prisma;
