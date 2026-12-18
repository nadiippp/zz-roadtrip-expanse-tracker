import { execSync } from "node:child_process";

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());
const hasUnpooledUrl = Boolean(process.env.DATABASE_URL_UNPOOLED?.trim());

if (!hasDatabaseUrl) {
  console.log("[db-sync] DATABASE_URL not set, skipping prisma db push & seed.");
  process.exit(0);
}

if (!hasUnpooledUrl) {
  process.env.DATABASE_URL_UNPOOLED = process.env.DATABASE_URL;
}

console.log("[db-sync] Pushing Prisma schema to PostgreSQL...");
execSync("npx prisma db push --skip-generate", {
  stdio: "inherit",
});

console.log("[db-sync] Seeding families and traffic statuses...");
execSync("npx tsx prisma/seed.ts", {
  stdio: "inherit",
});
