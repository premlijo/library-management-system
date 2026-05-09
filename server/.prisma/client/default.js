// This file is a workaround for the Prisma client import issue
// The actual client is generated in src/generated

const { PrismaClient } = require('../../src/generated');

module.exports = {
  PrismaClient
};
