import type {
  CategoryValue,
  CheckpointValue,
  TrafficConditionValue,
} from "./constants";

export interface SeedTrafficStatus {
  id: string;
  segment: string;
  condition: TrafficConditionValue;
  note: string;
  reportedBy: string;
  minutesAgo: number;
}

export const SEED_TRAFFIC_STATUSES: SeedTrafficStatus[] = [
  {
    id: "pku-jbi",
    segment: "Pekanbaru ke Jambi",
    condition: "LANCAR",
    note: "Lintas timur terpantau lancar, perhatikan truk logistik di tanjakan.",
    reportedBy: "Ridho Family",
    minutesAgo: 95,
  },
  {
    id: "jbi-plg",
    segment: "Jambi ke Palembang",
    condition: "RAMAI_LANCAR",
    note: "Ramai lancar menjelang pasar daerah, kecepatan rata-rata stabil.",
    reportedBy: "Andi Family",
    minutesAgo: 70,
  },
  {
    id: "plg-lpg",
    segment: "Tol Palembang ke Lampung",
    condition: "LANCAR",
    note: "Ruas Tol Trans Sumatera lancar, rest area KM 215 masih lengang.",
    reportedBy: "Arief Family",
    minutesAgo: 50,
  },
  {
    id: "bkh-mrk",
    segment: "Pelabuhan Bakauheni ke Merak",
    condition: "PADAT",
    note: "Antrean kendaraan di dermaga reguler, dermaga eksekutif lebih cepat.",
    reportedBy: "Hendra Family",
    minutesAgo: 25,
  },
  {
    id: "mrk-cbr",
    segment: "Tol Merak ke Cibubur",
    condition: "RAMAI_LANCAR",
    note: "Padat singkat di gerbang Cikupa, arah JORR ke Cibubur ramai lancar.",
    reportedBy: "Fakhri Family",
    minutesAgo: 15,
  },
];

export interface SeedFamily {
  id: string;
  name: string;
  slug: string;
  initials: string;
  accentColor: string;
}

export interface SeedExpense {
  userId: string;
  amount: number;
  category: CategoryValue;
  description: string;
  daysAgo: number;
  hour: number;
  minute: number;
  checkpoint: CheckpointValue | null;
}

export const SEED_FAMILIES: SeedFamily[] = [
  {
    id: "ridho-family",
    name: "Ridho Family",
    slug: "ridho-family",
    initials: "RF",
    accentColor: "#1D3557",
  },
  {
    id: "andi-family",
    name: "Andi Family",
    slug: "andi-family",
    initials: "AF",
    accentColor: "#C85A32",
  },
  {
    id: "arief-family",
    name: "Arief Family",
    slug: "arief-family",
    initials: "AR",
    accentColor: "#2A7B6F",
  },
  {
    id: "hendra-family",
    name: "Hendra Family",
    slug: "hendra-family",
    initials: "HF",
    accentColor: "#B87A1E",
  },
  {
    id: "fakhri-family",
    name: "Fakhri Family",
    slug: "fakhri-family",
    initials: "FF",
    accentColor: "#5B4B73",
  },
];

// All families start with Rp 0 (no sample expenses seeded)
export const SEED_EXPENSES: SeedExpense[] = [];

// Used to safely clean up previously seeded sample rows without touching real user entries
export const LEGACY_SAMPLE_EXPENSE_DESCRIPTIONS: string[] = [
  "Isi Pertamax full tank sebelum berangkat",
  "Sarapan lontong dan kopi keluarga",
  "Makan siang rumah makan Padang lintas timur",
  "Hotel transit 1 malam dekat pusat kota",
  "Saldo e-Toll ruas Palembang ke Lampung",
  "Isi BBM rest area tol Trans Sumatera",
  "Tiket kapal eksekutif penyeberangan Selat Sunda",
  "Kopi hangat, air mineral, dan roti di dermaga",
  "Tol Merak menuju Jakarta dan Cibubur",
  "Makan siang bersama setibanya di Cibubur",
  "Isi Dexlite full tank keberangkatan",
  "Makan malam pindang patin",
  "Kamar keluarga transit Palembang",
  "Top up e-Money tol Trans Sumatera",
  "Tiket kapal reguler golongan IVA",
  "Oleh-oleh pempek dan keripik pisang",
  "Pertamax Turbo awal perjalanan",
  "Makan siang keluarga di rest area",
  "Penginapan keluarga Bandar Lampung",
  "Tiket penyeberangan dermaga eksekutif",
  "Cuci mobil dan cek tekanan ban",
  "Isi BBM sebelum masuk lintas tengah",
  "Isi kartu tol Trans Sumatera",
  "Makan malam seafood dekat pelabuhan",
  "Tiket feri Bakauheni ke Merak",
  "Snack anak-anak dan minuman dingin",
  "Full tank SPBU Pekanbaru",
  "Hotel transit 1 malam Jambi",
  "Saldo tol ruas Kayu Agung ke Bakauheni",
  "Tiket kapal eksekutif keluarga",
  "Makan siang soto betawi di rest area",
];

export function buildSeedDate(
  daysAgo: number,
  hour: number,
  minute: number,
  referenceDate: Date = new Date()
): Date {
  const date = new Date(referenceDate);
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date;
}
