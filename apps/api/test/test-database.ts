import type { PrismaService } from '../src/prisma/prisma.service.js';

// Protect the test database by ensuring it ends with "_test"
// Throws an error if DATABASE_URL does not point to a database ending with "_test".
export function assertTestDatabase(): void {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL est absente : impossible de lancer les tests.');
  }

  // extract the database name from the URL, without exposing the password in errors.
  const databaseName = new URL(url).pathname.slice(1);
  if (!databaseName.endsWith('_test')) {
    throw new Error(
      `Refus : les tests doivent tourner sur une base "_test", pas sur "${databaseName}".`,
    );
  }
}

// Resets the database by truncating all tables except the migration history.
// Should be called before each test to start from a known state.
export async function resetDatabase(prisma: PrismaService): Promise<void> {
  assertTestDatabase();

  // Get the list of all tables in the public schema, excluding the migration history.
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'
  `;
  if (tables.length === 0) return;

  const tableList = tables.map(({ tablename }) => `"public"."${tablename}"`).join(', ');

  // Truncate all tables in the list, cascading to dependent tables.
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${tableList} CASCADE`);
}