import { z } from "zod";
import {
  ANALYTICS_RANGES,
  CHECKPOINTS,
  EXPENSE_CATEGORIES,
  TRAFFIC_CONDITIONS,
  TRAFFIC_SEGMENTS,
} from "./constants";

const categoryValues = EXPENSE_CATEGORIES.map((c) => c.value) as [
  string,
  ...string[],
];
const checkpointValues = CHECKPOINTS.map((c) => c.value) as [
  string,
  ...string[],
];
const rangeValues = ANALYTICS_RANGES.map((r) => r.value) as [
  string,
  ...string[],
];

export const createExpenseSchema = z.object({
  amount: z
    .number({ invalid_type_error: "Nominal harus berupa angka" })
    .int("Nominal harus bilangan bulat")
    .min(100, "Nominal minimal Rp 100")
    .max(500_000_000, "Nominal terlalu besar"),
  category: z.enum(categoryValues, {
    errorMap: () => ({ message: "Pilih kategori pengeluaran yang valid" }),
  }),
  description: z
    .string()
    .trim()
    .min(2, "Catatan minimal 2 karakter")
    .max(160, "Catatan maksimal 160 karakter"),
  date: z
    .string()
    .refine((val) => !Number.isNaN(new Date(val).getTime()), {
      message: "Tanggal dan waktu tidak valid",
    }),
  checkpoint: z
    .enum(checkpointValues)
    .nullable()
    .optional()
    .transform((val) => (val ? val : null)),
});

export const updateExpenseSchema = createExpenseSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "Minimal satu field harus diubah",
  }
);

export const loginSchema = z.object({
  userId: z.string().trim().min(1, "Pilih profil keluarga terlebih dahulu"),
});

export const analyticsRangeSchema = z.enum(rangeValues).default("7d");

const trafficConditionValues = TRAFFIC_CONDITIONS.map((t) => t.value) as [
  string,
  ...string[],
];
const trafficSegmentIds = TRAFFIC_SEGMENTS.map((s) => s.id) as [
  string,
  ...string[],
];

export const updateTrafficSchema = z.object({
  id: z.enum(trafficSegmentIds, {
    errorMap: () => ({ message: "Ruas jalan tidak valid" }),
  }),
  condition: z.enum(trafficConditionValues, {
    errorMap: () => ({ message: "Pilih kondisi lalu lintas yang valid" }),
  }),
  note: z
    .string()
    .trim()
    .min(3, "Catatan kondisi minimal 3 karakter")
    .max(140, "Catatan kondisi maksimal 140 karakter"),
  reportedBy: z
    .string()
    .trim()
    .min(2, "Pilih pelapor dari daftar keluarga")
    .max(60, "Nama pelapor terlalu panjang"),
});
