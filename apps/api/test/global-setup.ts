import { execSync } from "child_process";
import { assertTestDatabase } from "./test-database.js";

// Global setup for tests.
// Ensures the test database is used and applies pending migrations.
export default function setup(): void {
  assertTestDatabase();
  execSync('pnpm exec prisma migrate deploy', { stdio: 'inherit', env: process.env });
}