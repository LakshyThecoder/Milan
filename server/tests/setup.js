/**
 * Global test setup
 * Runs once before all test suites
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function setup() {
  console.log('🧪 Setting up test environment...');
  
  // Verify database connection
  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connection verified');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('Make sure DATABASE_URL is set in .env');
    process.exit(1);
  }
  
  // Clean up any leftover test data from previous runs
  const testEmailPattern = 'test-%@example.com';
  await prisma.$executeRaw`
    DELETE FROM "Message" WHERE "userId" IN (
      SELECT id FROM "User" WHERE email LIKE ${testEmailPattern}
    )
  `;
  await prisma.$executeRaw`
    DELETE FROM "Task" WHERE "userId" IN (
      SELECT id FROM "User" WHERE email LIKE ${testEmailPattern}
    )
  `;
  await prisma.$executeRaw`
    DELETE FROM "Agent" WHERE "userId" IN (
      SELECT id FROM "User" WHERE email LIKE ${testEmailPattern}
    )
  `;
  await prisma.$executeRaw`
    DELETE FROM "User" WHERE email LIKE ${testEmailPattern}
  `;
  
  console.log('✅ Test environment ready');
  
  return async () => {
    // Teardown
    console.log('🧹 Cleaning up test environment...');
    await prisma.$disconnect();
  };
}
