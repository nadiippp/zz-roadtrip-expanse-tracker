import type {
  AnalyticsRange,
  CategoryValue,
  CheckpointValue,
  TrafficConditionValue,
} from "./constants";

export interface TrafficStatusRecord {
  id: string;
  segment: string;
  condition: TrafficConditionValue;
  note: string;
  reportedBy: string;
  updatedAt: string;
  mapsUrl: string;
}

export interface FamilyUser {
  id: string;
  name: string;
  slug: string;
  initials: string;
  accentColor: string;
  totalSpent?: number;
  expenseCount?: number;
}

export interface ExpenseRecord {
  id: string;
  userId: string;
  amount: number;
  category: CategoryValue;
  description: string;
  date: string;
  checkpoint: CheckpointValue | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    initials: string;
    accentColor: string;
  };
}

export interface TimeSeriesPoint {
  key: string;
  label: string;
  total: number;
  count: number;
}

export interface CategoryBreakdownItem {
  category: CategoryValue;
  label: string;
  color: string;
  total: number;
  count: number;
  percentage: number;
}

export interface FamilyComparisonItem {
  userId: string;
  name: string;
  initials: string;
  accentColor: string;
  total: number;
  count: number;
  percentage: number;
}

export interface CheckpointSummaryItem {
  checkpoint: CheckpointValue;
  label: string;
  total: number;
  count: number;
}

export interface AnalyticsResponse {
  range: AnalyticsRange;
  scope: "family" | "all";
  demoMode: boolean;
  summary: {
    totalSpent: number;
    averagePerDay: number;
    topCategory: {
      category: CategoryValue;
      label: string;
      total: number;
      percentage: number;
    } | null;
    transactionCount: number;
    activeDays: number;
  };
  timeSeries: TimeSeriesPoint[];
  categoryBreakdown: CategoryBreakdownItem[];
  familyComparison: FamilyComparisonItem[];
  checkpointSummary: CheckpointSummaryItem[];
}
