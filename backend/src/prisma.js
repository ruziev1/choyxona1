// Bitta Prisma client — hamma service shu orqali bazaga murojaat qiladi
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;
