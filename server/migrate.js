import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function migrate() {
  console.log('Running full schema migration...\n');

  // ── User ──
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "User" (
      "id"           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
      "email"        TEXT UNIQUE NOT NULL,
      "password"     TEXT,
      "name"         TEXT,
      "company"      TEXT,
      "businessType" TEXT,
      "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
      "updatedAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  console.log('✓ User');

  // ── Agent ──
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Agent" (
      "id"        TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
      "userId"    TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
      "type"      TEXT NOT NULL,
      "name"      TEXT NOT NULL,
      "email"     TEXT UNIQUE NOT NULL,
      "status"    TEXT NOT NULL DEFAULT 'active',
      "businessDescription" TEXT,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  console.log('✓ Agent');

  // ── Task ──
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Task" (
      "id"          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
      "userId"      TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
      "agentId"     TEXT REFERENCES "Agent"("id") ON DELETE SET NULL,
      "title"       TEXT NOT NULL,
      "description" TEXT,
      "status"      TEXT NOT NULL DEFAULT 'pending',
      "priority"    TEXT NOT NULL DEFAULT 'medium',
      "dueDate"     TIMESTAMPTZ,
      "result"      TEXT,
      "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
      "updatedAt"   TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  console.log('✓ Task');

  // ── Message ──
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Message" (
      "id"        TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
      "userId"    TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
      "agentId"   TEXT REFERENCES "Agent"("id") ON DELETE SET NULL,
      "from"      TEXT NOT NULL,
      "to"        TEXT NOT NULL,
      "subject"   TEXT,
      "content"   TEXT NOT NULL,
      "read"      BOOLEAN NOT NULL DEFAULT false,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  console.log('✓ Message');

  // ── Integration ──
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Integration" (
      "id"           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
      "userId"       TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
      "type"         TEXT NOT NULL,
      "name"         TEXT NOT NULL,
      "status"       TEXT NOT NULL DEFAULT 'disconnected',
      "accessToken"  TEXT,
      "refreshToken" TEXT,
      "metadata"     TEXT,
      "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
      "updatedAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  console.log('✓ Integration');

  // ── BusinessProfile ──
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "BusinessProfile" (
      "id"             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
      "userId"         TEXT UNIQUE NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
      "businessName"   TEXT,
      "description"    TEXT NOT NULL DEFAULT '',
      "websiteUrl"     TEXT,
      "industry"       TEXT,
      "goals"          TEXT NOT NULL DEFAULT '[]',
      "audience"       TEXT NOT NULL DEFAULT '[]',
      "competitorUrls" TEXT NOT NULL DEFAULT '[]',
      "addonData"      TEXT,
      "createdAt"      TIMESTAMPTZ NOT NULL DEFAULT now(),
      "updatedAt"      TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  console.log('✓ BusinessProfile');

  // ── AuditResult ──
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "AuditResult" (
      "id"              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
      "userId"          TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
      "status"          TEXT NOT NULL DEFAULT 'pending',
      "strategy"        TEXT,
      "websiteAnalysis" TEXT,
      "competitorData"  TEXT,
      "serpData"        TEXT,
      "newsSignals"     TEXT,
      "redditInsights"  TEXT,
      "trendingTopics"  TEXT,
      "errorMessage"    TEXT,
      "startedAt"       TIMESTAMPTZ NOT NULL DEFAULT now(),
      "completedAt"     TIMESTAMPTZ,
      "updatedAt"       TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  console.log('✓ AuditResult');

  // ── Indexes ──
  const indexes = [
    `CREATE INDEX IF NOT EXISTS "Agent_userId_idx" ON "Agent"("userId")`,
    `CREATE INDEX IF NOT EXISTS "Agent_type_idx" ON "Agent"("type")`,
    `CREATE INDEX IF NOT EXISTS "Task_userId_idx" ON "Task"("userId")`,
    `CREATE INDEX IF NOT EXISTS "Task_agentId_idx" ON "Task"("agentId")`,
    `CREATE INDEX IF NOT EXISTS "Task_status_idx" ON "Task"("status")`,
    `CREATE INDEX IF NOT EXISTS "Message_userId_idx" ON "Message"("userId")`,
    `CREATE INDEX IF NOT EXISTS "Message_agentId_idx" ON "Message"("agentId")`,
    `CREATE INDEX IF NOT EXISTS "Message_read_idx" ON "Message"("read")`,
    `CREATE INDEX IF NOT EXISTS "Integration_userId_idx" ON "Integration"("userId")`,
    `CREATE INDEX IF NOT EXISTS "Integration_type_idx" ON "Integration"("type")`,
    `CREATE INDEX IF NOT EXISTS "BusinessProfile_userId_idx" ON "BusinessProfile"("userId")`,
    `CREATE INDEX IF NOT EXISTS "AuditResult_userId_idx" ON "AuditResult"("userId")`,
    `CREATE INDEX IF NOT EXISTS "AuditResult_status_idx" ON "AuditResult"("status")`,
  ];
  for (const sql of indexes) await prisma.$executeRawUnsafe(sql);
  console.log('✓ Indexes');

  console.log('\n✅ All migrations complete.');
  await prisma.$disconnect();
}

migrate().catch(e => { console.error(e); process.exit(1); });
