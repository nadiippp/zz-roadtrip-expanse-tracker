import { PrismaClient, TrafficCondition } from "@prisma/client";
import {
  LEGACY_SAMPLE_EXPENSE_DESCRIPTIONS,
  SEED_FAMILIES,
  SEED_TRAFFIC_STATUSES,
} from "../src/lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ZZ Roadtrip Expanse Tracker database...");

  for (const family of SEED_FAMILIES) {
    await prisma.user.upsert({
      where: { id: family.id },
      update: {
        name: family.name,
        slug: family.slug,
        initials: family.initials,
        accentColor: family.accentColor,
      },
      create: family,
    });
  }

  // Remove any previously seeded sample expenses so all families start clean at Rp 0
  const removed = await prisma.expense.deleteMany({
    where: {
      description: {
        in: LEGACY_SAMPLE_EXPENSE_DESCRIPTIONS,
      },
    },
  });

  if (removed.count > 0) {
    console.log(`Removed ${removed.count} legacy sample expenses.`);
  }

  for (const traffic of SEED_TRAFFIC_STATUSES) {
    await prisma.trafficStatus.upsert({
      where: { id: traffic.id },
      update: {},
      create: {
        id: traffic.id,
        segment: traffic.segment,
        condition: traffic.condition as TrafficCondition,
        note: traffic.note,
        reportedBy: traffic.reportedBy,
      },
    });
  }

  console.log(
    `Synced ${SEED_FAMILIES.length} families and ${SEED_TRAFFIC_STATUSES.length} route traffic segments (0 sample expenses).`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
