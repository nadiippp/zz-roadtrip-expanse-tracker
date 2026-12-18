import {
  PrismaClient,
  ExpenseCategory,
  Checkpoint,
  TrafficCondition,
} from "@prisma/client";
import {
  SEED_FAMILIES,
  SEED_EXPENSES,
  SEED_TRAFFIC_STATUSES,
  buildSeedDate,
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

  const existingCount = await prisma.expense.count();
  if (existingCount === 0) {
    const now = new Date();
    await prisma.expense.createMany({
      data: SEED_EXPENSES.map((item) => ({
        userId: item.userId,
        amount: item.amount,
        category: item.category as ExpenseCategory,
        description: item.description,
        date: buildSeedDate(item.daysAgo, item.hour, item.minute, now),
        checkpoint: item.checkpoint ? (item.checkpoint as Checkpoint) : null,
      })),
    });
    console.log(
      `Inserted ${SEED_FAMILIES.length} families and ${SEED_EXPENSES.length} sample expenses.`
    );
  } else {
    console.log(
      `Families synced (${SEED_FAMILIES.length}). Skipped sample expenses because ${existingCount} records already exist.`
    );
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

  console.log(`Synced ${SEED_TRAFFIC_STATUSES.length} route traffic segments.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
