import { ExpenseCategory, Checkpoint, TrafficCondition } from "@prisma/client";
import { prisma } from "./prisma";
import {
  CATEGORY_MAP,
  CHECKPOINT_MAP,
  CHECKPOINTS,
  EXPENSE_CATEGORIES,
  TRAFFIC_SEGMENTS,
  type AnalyticsRange,
  type CategoryValue,
  type CheckpointValue,
  type TrafficConditionValue,
} from "./constants";
import {
  SEED_EXPENSES,
  SEED_FAMILIES,
  SEED_TRAFFIC_STATUSES,
  buildSeedDate,
} from "./seed-data";
import type {
  AnalyticsResponse,
  CategoryBreakdownItem,
  CheckpointSummaryItem,
  ExpenseRecord,
  FamilyComparisonItem,
  FamilyUser,
  TimeSeriesPoint,
  TrafficStatusRecord,
} from "./types";

export function isDemoMode(): boolean {
  if (process.env.DEMO_MODE === "true") return true;
  if (!process.env.DATABASE_URL) return true;
  return false;
}

interface DemoState {
  users: FamilyUser[];
  expenses: ExpenseRecord[];
  traffic: TrafficStatusRecord[];
}

const globalForDemo = globalThis as unknown as {
  zzDemoState: DemoState | undefined;
};

function getDemoState(): DemoState {
  if (!globalForDemo.zzDemoState) {
    const now = new Date();
    const users: FamilyUser[] = SEED_FAMILIES.map((f) => ({ ...f }));
    const userMap = new Map(users.map((u) => [u.id, u]));
    const expenses: ExpenseRecord[] = SEED_EXPENSES.map((item, idx) => {
      const dateIso = buildSeedDate(
        item.daysAgo,
        item.hour,
        item.minute,
        now
      ).toISOString();
      const user = userMap.get(item.userId);
      return {
        id: `demo-exp-${idx + 1}`,
        userId: item.userId,
        amount: item.amount,
        category: item.category,
        description: item.description,
        date: dateIso,
        checkpoint: item.checkpoint,
        createdAt: dateIso,
        updatedAt: dateIso,
        user: user
          ? {
              id: user.id,
              name: user.name,
              initials: user.initials,
              accentColor: user.accentColor,
            }
          : undefined,
      };
    });
    const mapsMap = new Map<string, string>(
      TRAFFIC_SEGMENTS.map((s) => [s.id, s.mapsUrl])
    );
    const traffic: TrafficStatusRecord[] = SEED_TRAFFIC_STATUSES.map((t) => {
      const updated = new Date(now.getTime() - t.minutesAgo * 60_000);
      return {
        id: t.id,
        segment: t.segment,
        condition: t.condition,
        note: t.note,
        reportedBy: t.reportedBy,
        updatedAt: updated.toISOString(),
        mapsUrl: mapsMap.get(t.id) ?? "https://www.google.com/maps",
      };
    });
    globalForDemo.zzDemoState = { users, expenses, traffic };
  }
  return globalForDemo.zzDemoState;
}

export async function listUsers(): Promise<FamilyUser[]> {
  if (isDemoMode()) {
    const state = getDemoState();
    return state.users.map((u) => {
      const userExpenses = state.expenses.filter((e) => e.userId === u.id);
      return {
        ...u,
        totalSpent: userExpenses.reduce((sum, e) => sum + e.amount, 0),
        expenseCount: userExpenses.length,
      };
    });
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      expenses: {
        select: { amount: true },
      },
    },
  });

  // Preserve canonical family order matching SEED_FAMILIES
  const orderIndex = new Map(SEED_FAMILIES.map((f, i) => [f.id, i]));
  users.sort(
    (a, b) => (orderIndex.get(a.id) ?? 99) - (orderIndex.get(b.id) ?? 99)
  );

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    slug: u.slug,
    initials: u.initials,
    accentColor: u.accentColor,
    totalSpent: u.expenses.reduce((sum, e) => sum + e.amount, 0),
    expenseCount: u.expenses.length,
  }));
}

export async function getUserById(userId: string): Promise<FamilyUser | null> {
  if (isDemoMode()) {
    const state = getDemoState();
    return state.users.find((u) => u.id === userId) ?? null;
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    slug: user.slug,
    initials: user.initials,
    accentColor: user.accentColor,
  };
}

export interface ListExpensesFilters {
  userId?: string;
  category?: CategoryValue;
  checkpoint?: CheckpointValue;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function listExpenses(
  filters: ListExpensesFilters
): Promise<ExpenseRecord[]> {
  if (isDemoMode()) {
    const state = getDemoState();
    return state.expenses
      .filter((item) => {
        if (filters.userId && item.userId !== filters.userId) return false;
        if (filters.category && item.category !== filters.category) return false;
        if (filters.checkpoint && item.checkpoint !== filters.checkpoint)
          return false;
        if (filters.search) {
          const q = filters.search.toLowerCase();
          const cpLabel = item.checkpoint
            ? CHECKPOINT_MAP[item.checkpoint].toLowerCase()
            : "";
          const catLabel = CATEGORY_MAP[item.category].label.toLowerCase();
          const familyName = item.user?.name.toLowerCase() ?? "";
          if (
            !item.description.toLowerCase().includes(q) &&
            !cpLabel.includes(q) &&
            !catLabel.includes(q) &&
            !familyName.includes(q)
          ) {
            return false;
          }
        }
        if (filters.dateFrom) {
          const from = new Date(`${filters.dateFrom}T00:00:00`);
          if (new Date(item.date) < from) return false;
        }
        if (filters.dateTo) {
          const to = new Date(`${filters.dateTo}T23:59:59.999`);
          if (new Date(item.date) > to) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  const where: Record<string, unknown> = {};
  if (filters.userId) where.userId = filters.userId;
  if (filters.category) where.category = filters.category as ExpenseCategory;
  if (filters.checkpoint) where.checkpoint = filters.checkpoint as Checkpoint;
  if (filters.search) {
    where.description = {
      contains: filters.search,
      mode: "insensitive",
    };
  }
  if (filters.dateFrom || filters.dateTo) {
    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (filters.dateFrom) {
      dateFilter.gte = new Date(`${filters.dateFrom}T00:00:00`);
    }
    if (filters.dateTo) {
      dateFilter.lte = new Date(`${filters.dateTo}T23:59:59.999`);
    }
    where.date = dateFilter;
  }

  const rows = await prisma.expense.findMany({
    where,
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          initials: true,
          accentColor: true,
        },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    amount: row.amount,
    category: row.category as CategoryValue,
    description: row.description,
    date: row.date.toISOString(),
    checkpoint: (row.checkpoint as CheckpointValue | null) ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    user: row.user,
  }));
}

export async function createExpense(input: {
  userId: string;
  amount: number;
  category: CategoryValue;
  description: string;
  date: Date;
  checkpoint: CheckpointValue | null;
}): Promise<ExpenseRecord> {
  if (isDemoMode()) {
    const state = getDemoState();
    const user = state.users.find((u) => u.id === input.userId);
    const nowIso = new Date().toISOString();
    const created: ExpenseRecord = {
      id: `demo-exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: input.userId,
      amount: input.amount,
      category: input.category,
      description: input.description,
      date: input.date.toISOString(),
      checkpoint: input.checkpoint,
      createdAt: nowIso,
      updatedAt: nowIso,
      user: user
        ? {
            id: user.id,
            name: user.name,
            initials: user.initials,
            accentColor: user.accentColor,
          }
        : undefined,
    };
    state.expenses.unshift(created);
    return created;
  }

  const created = await prisma.expense.create({
    data: {
      userId: input.userId,
      amount: input.amount,
      category: input.category as ExpenseCategory,
      description: input.description,
      date: input.date,
      checkpoint: input.checkpoint ? (input.checkpoint as Checkpoint) : null,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          initials: true,
          accentColor: true,
        },
      },
    },
  });

  return {
    id: created.id,
    userId: created.userId,
    amount: created.amount,
    category: created.category as CategoryValue,
    description: created.description,
    date: created.date.toISOString(),
    checkpoint: (created.checkpoint as CheckpointValue | null) ?? null,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
    user: created.user,
  };
}

export async function getExpenseById(id: string): Promise<ExpenseRecord | null> {
  if (isDemoMode()) {
    const state = getDemoState();
    return state.expenses.find((e) => e.id === id) ?? null;
  }

  const row = await prisma.expense.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          initials: true,
          accentColor: true,
        },
      },
    },
  });
  if (!row) return null;
  return {
    id: row.id,
    userId: row.userId,
    amount: row.amount,
    category: row.category as CategoryValue,
    description: row.description,
    date: row.date.toISOString(),
    checkpoint: (row.checkpoint as CheckpointValue | null) ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    user: row.user,
  };
}

export async function updateExpense(
  id: string,
  input: {
    amount?: number;
    category?: CategoryValue;
    description?: string;
    date?: Date;
    checkpoint?: CheckpointValue | null;
  }
): Promise<ExpenseRecord | null> {
  if (isDemoMode()) {
    const state = getDemoState();
    const index = state.expenses.findIndex((e) => e.id === id);
    if (index === -1) return null;
    const current = state.expenses[index];
    const updated: ExpenseRecord = {
      ...current,
      amount: input.amount ?? current.amount,
      category: input.category ?? current.category,
      description: input.description ?? current.description,
      date: input.date ? input.date.toISOString() : current.date,
      checkpoint:
        input.checkpoint !== undefined ? input.checkpoint : current.checkpoint,
      updatedAt: new Date().toISOString(),
    };
    state.expenses[index] = updated;
    return updated;
  }

  const updated = await prisma.expense.update({
    where: { id },
    data: {
      ...(input.amount !== undefined ? { amount: input.amount } : {}),
      ...(input.category !== undefined
        ? { category: input.category as ExpenseCategory }
        : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(input.date !== undefined ? { date: input.date } : {}),
      ...(input.checkpoint !== undefined
        ? {
            checkpoint: input.checkpoint
              ? (input.checkpoint as Checkpoint)
              : null,
          }
        : {}),
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          initials: true,
          accentColor: true,
        },
      },
    },
  });

  return {
    id: updated.id,
    userId: updated.userId,
    amount: updated.amount,
    category: updated.category as CategoryValue,
    description: updated.description,
    date: updated.date.toISOString(),
    checkpoint: (updated.checkpoint as CheckpointValue | null) ?? null,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
    user: updated.user,
  };
}

export async function deleteExpense(id: string): Promise<boolean> {
  if (isDemoMode()) {
    const state = getDemoState();
    const index = state.expenses.findIndex((e) => e.id === id);
    if (index === -1) return false;
    state.expenses.splice(index, 1);
    return true;
  }

  try {
    await prisma.expense.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

function getRangeWindow(range: AnalyticsRange, now: Date): {
  start: Date;
  buckets: { key: string; label: string; startMs: number; endMs: number }[];
} {
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  if (range === "1d") {
    // Last 1 day split into 6 slots of 4 hours for readable intraday view
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const slots = [
      { label: "00-04", startH: 0, endH: 4 },
      { label: "04-08", startH: 4, endH: 8 },
      { label: "08-12", startH: 8, endH: 12 },
      { label: "12-16", startH: 12, endH: 16 },
      { label: "16-20", startH: 16, endH: 20 },
      { label: "20-24", startH: 20, endH: 24 },
    ];
    return {
      start,
      buckets: slots.map((slot) => {
        const s = new Date(start);
        s.setHours(slot.startH, 0, 0, 0);
        const e = new Date(start);
        e.setHours(slot.endH, 0, 0, 0);
        return {
          key: slot.label,
          label: slot.label,
          startMs: s.getTime(),
          endMs: e.getTime(),
        };
      }),
    };
  }

  const dayCount = range === "3d" ? 3 : range === "7d" ? 7 : 30;
  const start = new Date(now);
  start.setDate(start.getDate() - (dayCount - 1));
  start.setHours(0, 0, 0, 0);

  if (range === "1m") {
    // Group 30 days into 6 clean 5-day intervals so mobile/desktop charts stay crisp
    const buckets: { key: string; label: string; startMs: number; endMs: number }[] = [];
    const fmt = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    });
    for (let i = 0; i < 6; i++) {
      const s = new Date(start);
      s.setDate(start.getDate() + i * 5);
      s.setHours(0, 0, 0, 0);
      const e = new Date(s);
      e.setDate(s.getDate() + 4);
      e.setHours(23, 59, 59, 999);
      buckets.push({
        key: `w-${i}`,
        label: `${fmt.format(s)}`,
        startMs: s.getTime(),
        endMs: e.getTime() + 1,
      });
    }
    return { start, buckets };
  }

  // Daily buckets for 3d and 7d
  const fmt = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  });
  const buckets: { key: string; label: string; startMs: number; endMs: number }[] = [];
  for (let i = 0; i < dayCount; i++) {
    const s = new Date(start);
    s.setDate(start.getDate() + i);
    s.setHours(0, 0, 0, 0);
    const e = new Date(s);
    e.setHours(23, 59, 59, 999);
    buckets.push({
      key: s.toISOString().slice(0, 10),
      label: fmt.format(s),
      startMs: s.getTime(),
      endMs: e.getTime() + 1,
    });
  }
  return { start, buckets };
}

export async function getAnalytics(params: {
  userId?: string;
  range: AnalyticsRange;
}): Promise<AnalyticsResponse> {
  const now = new Date();
  const { start, buckets } = getRangeWindow(params.range, now);

  const [users, allExpenses] = await Promise.all([
    listUsers(),
    listExpenses({}),
  ]);

  // Filter by time window
  const expensesInRange = allExpenses.filter(
    (e) => new Date(e.date).getTime() >= start.getTime()
  );

  // Scope expenses (either single family or all families)
  const scopedExpenses = params.userId
    ? expensesInRange.filter((e) => e.userId === params.userId)
    : expensesInRange;

  const totalSpent = scopedExpenses.reduce((sum, e) => sum + e.amount, 0);
  const transactionCount = scopedExpenses.length;

  const uniqueDays = new Set(
    scopedExpenses.map((e) => new Date(e.date).toISOString().slice(0, 10))
  );
  const rangeDivisor =
    params.range === "1d"
      ? 1
      : params.range === "3d"
        ? 3
        : params.range === "7d"
          ? 7
          : 30;
  const activeDays = uniqueDays.size;
  const averagePerDay =
    transactionCount > 0 ? Math.round(totalSpent / Math.max(activeDays, 1)) : 0;

  // Time series
  const timeSeries: TimeSeriesPoint[] = buckets.map((bucket) => {
    const matching = scopedExpenses.filter((e) => {
      const t = new Date(e.date).getTime();
      return t >= bucket.startMs && t < bucket.endMs;
    });
    return {
      key: bucket.key,
      label: bucket.label,
      total: matching.reduce((sum, e) => sum + e.amount, 0),
      count: matching.length,
    };
  });

  // Category breakdown
  const catTotals = new Map<CategoryValue, { total: number; count: number }>();
  for (const cat of EXPENSE_CATEGORIES) {
    catTotals.set(cat.value, { total: 0, count: 0 });
  }
  for (const item of scopedExpenses) {
    const prev = catTotals.get(item.category) ?? { total: 0, count: 0 };
    catTotals.set(item.category, {
      total: prev.total + item.amount,
      count: prev.count + 1,
    });
  }

  const categoryBreakdown: CategoryBreakdownItem[] = EXPENSE_CATEGORIES.map(
    (cat) => {
      const stat = catTotals.get(cat.value) ?? { total: 0, count: 0 };
      return {
        category: cat.value,
        label: cat.label,
        color: cat.color,
        total: stat.total,
        count: stat.count,
        percentage:
          totalSpent > 0 ? Math.round((stat.total / totalSpent) * 100) : 0,
      };
    }
  )
    .filter((item) => item.total > 0)
    .sort((a, b) => b.total - a.total);

  const topCat = categoryBreakdown[0] ?? null;

  // Family comparison (across all 5 families in the selected range)
  const grandTotalAllFamilies = expensesInRange.reduce(
    (sum, e) => sum + e.amount,
    0
  );
  const familyComparison: FamilyComparisonItem[] = users
    .map((u) => {
      const famExpenses = expensesInRange.filter((e) => e.userId === u.id);
      const famTotal = famExpenses.reduce((sum, e) => sum + e.amount, 0);
      return {
        userId: u.id,
        name: u.name,
        initials: u.initials,
        accentColor: u.accentColor,
        total: famTotal,
        count: famExpenses.length,
        percentage:
          grandTotalAllFamilies > 0
            ? Math.round((famTotal / grandTotalAllFamilies) * 100)
            : 0,
      };
    })
    .sort((a, b) => b.total - a.total);

  // Checkpoint summary (ordered Pekanbaru -> Cibubur)
  const cpMap = new Map<CheckpointValue, { total: number; count: number }>();
  for (const item of scopedExpenses) {
    if (!item.checkpoint) continue;
    const prev = cpMap.get(item.checkpoint) ?? { total: 0, count: 0 };
    cpMap.set(item.checkpoint, {
      total: prev.total + item.amount,
      count: prev.count + 1,
    });
  }
  const checkpointSummary: CheckpointSummaryItem[] = CHECKPOINTS.map((cp) => {
    const stat = cpMap.get(cp.value) ?? { total: 0, count: 0 };
    return {
      checkpoint: cp.value,
      label: cp.label,
      total: stat.total,
      count: stat.count,
    };
  });

  // Reference rangeDivisor to keep TypeScript strict happy if needed
  void rangeDivisor;

  return {
    range: params.range,
    scope: params.userId ? "family" : "all",
    demoMode: isDemoMode(),
    summary: {
      totalSpent,
      averagePerDay,
      topCategory: topCat
        ? {
            category: topCat.category,
            label: topCat.label,
            total: topCat.total,
            percentage: topCat.percentage,
          }
        : null,
      transactionCount,
      activeDays,
    },
    timeSeries,
    categoryBreakdown,
    familyComparison,
    checkpointSummary,
  };
}

export async function listTrafficStatuses(): Promise<TrafficStatusRecord[]> {
  const mapsMap = new Map<string, string>(
    TRAFFIC_SEGMENTS.map((s) => [s.id, s.mapsUrl])
  );
  const orderMap = new Map<string, number>(
    TRAFFIC_SEGMENTS.map((s, idx) => [s.id, idx])
  );

  if (isDemoMode()) {
    const state = getDemoState();
    return [...state.traffic].sort(
      (a, b) => (orderMap.get(a.id) ?? 99) - (orderMap.get(b.id) ?? 99)
    );
  }

  const rows = await prisma.trafficStatus.findMany();
  if (rows.length === 0) {
    const now = new Date();
    return SEED_TRAFFIC_STATUSES.map((t) => ({
      id: t.id,
      segment: t.segment,
      condition: t.condition,
      note: t.note,
      reportedBy: t.reportedBy,
      updatedAt: new Date(now.getTime() - t.minutesAgo * 60_000).toISOString(),
      mapsUrl: mapsMap.get(t.id) ?? "https://www.google.com/maps",
    }));
  }

  return rows
    .sort((a, b) => (orderMap.get(a.id) ?? 99) - (orderMap.get(b.id) ?? 99))
    .map((row) => ({
      id: row.id,
      segment: row.segment,
      condition: row.condition as TrafficConditionValue,
      note: row.note,
      reportedBy: row.reportedBy,
      updatedAt: row.updatedAt.toISOString(),
      mapsUrl: mapsMap.get(row.id) ?? "https://www.google.com/maps",
    }));
}

export async function updateTrafficStatus(input: {
  id: string;
  condition: TrafficConditionValue;
  note: string;
  reportedBy: string;
}): Promise<TrafficStatusRecord> {
  const seg = TRAFFIC_SEGMENTS.find((s) => s.id === input.id);
  const segmentName = seg?.segment ?? input.id;
  const mapsUrl = seg?.mapsUrl ?? "https://www.google.com/maps";

  if (isDemoMode()) {
    const state = getDemoState();
    const nowIso = new Date().toISOString();
    const idx = state.traffic.findIndex((t) => t.id === input.id);
    const updated: TrafficStatusRecord = {
      id: input.id,
      segment: segmentName,
      condition: input.condition,
      note: input.note,
      reportedBy: input.reportedBy,
      updatedAt: nowIso,
      mapsUrl,
    };
    if (idx === -1) {
      state.traffic.push(updated);
    } else {
      state.traffic[idx] = updated;
    }
    return updated;
  }

  const saved = await prisma.trafficStatus.upsert({
    where: { id: input.id },
    update: {
      condition: input.condition as TrafficCondition,
      note: input.note,
      reportedBy: input.reportedBy,
    },
    create: {
      id: input.id,
      segment: segmentName,
      condition: input.condition as TrafficCondition,
      note: input.note,
      reportedBy: input.reportedBy,
    },
  });

  return {
    id: saved.id,
    segment: saved.segment,
    condition: saved.condition as TrafficConditionValue,
    note: saved.note,
    reportedBy: saved.reportedBy,
    updatedAt: saved.updatedAt.toISOString(),
    mapsUrl,
  };
}

function slugifyFamilyName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `family-${Date.now()}`;
}

export async function createFamilyUser(input: {
  name: string;
  initials: string;
  accentColor: string;
}): Promise<FamilyUser> {
  const slug = slugifyFamilyName(input.name);
  const id = slug;

  if (isDemoMode()) {
    const state = getDemoState();
    const exists = state.users.some(
      (u) =>
        u.id === id || u.name.toLowerCase() === input.name.trim().toLowerCase()
    );
    if (exists) {
      throw new Error("Nama keluarga sudah terdaftar");
    }
    const created: FamilyUser = {
      id,
      slug,
      name: input.name.trim(),
      initials: input.initials.trim().toUpperCase().slice(0, 2),
      accentColor: input.accentColor,
      totalSpent: 0,
      expenseCount: 0,
    };
    state.users.push(created);
    return created;
  }

  const created = await prisma.user.create({
    data: {
      id,
      slug,
      name: input.name.trim(),
      initials: input.initials.trim().toUpperCase().slice(0, 2),
      accentColor: input.accentColor,
    },
  });

  return {
    id: created.id,
    slug: created.slug,
    name: created.name,
    initials: created.initials,
    accentColor: created.accentColor,
    totalSpent: 0,
    expenseCount: 0,
  };
}

export async function updateFamilyUser(
  id: string,
  input: {
    name?: string;
    initials?: string;
    accentColor?: string;
  }
): Promise<FamilyUser | null> {
  if (isDemoMode()) {
    const state = getDemoState();
    const idx = state.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    const current = state.users[idx];
    const updated: FamilyUser = {
      ...current,
      name: input.name !== undefined ? input.name.trim() : current.name,
      initials:
        input.initials !== undefined
          ? input.initials.trim().toUpperCase().slice(0, 2)
          : current.initials,
      accentColor: input.accentColor ?? current.accentColor,
    };
    state.users[idx] = updated;
    state.expenses = state.expenses.map((e) =>
      e.userId === id
        ? {
            ...e,
            user: {
              id: updated.id,
              name: updated.name,
              initials: updated.initials,
              accentColor: updated.accentColor,
            },
          }
        : e
    );
    return updated;
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.initials !== undefined
        ? { initials: input.initials.trim().toUpperCase().slice(0, 2) }
        : {}),
      ...(input.accentColor !== undefined
        ? { accentColor: input.accentColor }
        : {}),
    },
  });

  return {
    id: updated.id,
    slug: updated.slug,
    name: updated.name,
    initials: updated.initials,
    accentColor: updated.accentColor,
  };
}

export async function deleteFamilyUser(id: string): Promise<boolean> {
  if (isDemoMode()) {
    const state = getDemoState();
    const idx = state.users.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    state.users.splice(idx, 1);
    state.expenses = state.expenses.filter((e) => e.userId !== id);
    return true;
  }

  try {
    await prisma.user.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

export async function resetExpenses(userId?: string): Promise<number> {
  if (isDemoMode()) {
    const state = getDemoState();
    const before = state.expenses.length;
    state.expenses = userId
      ? state.expenses.filter((e) => e.userId !== userId)
      : [];
    return before - state.expenses.length;
  }

  const result = await prisma.expense.deleteMany({
    where: userId ? { userId } : {},
  });
  return result.count;
}
