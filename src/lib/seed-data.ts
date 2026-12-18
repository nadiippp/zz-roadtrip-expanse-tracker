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

export const SEED_EXPENSES: SeedExpense[] = [
  // Ridho Family
  {
    userId: "ridho-family",
    amount: 450000,
    category: "BBM",
    description: "Isi Pertamax full tank sebelum berangkat",
    daysAgo: 10,
    hour: 7,
    minute: 15,
    checkpoint: "PEKANBARU",
  },
  {
    userId: "ridho-family",
    amount: 165000,
    category: "MAKAN",
    description: "Sarapan lontong dan kopi keluarga",
    daysAgo: 10,
    hour: 8,
    minute: 40,
    checkpoint: "PEKANBARU",
  },
  {
    userId: "ridho-family",
    amount: 215000,
    category: "MAKAN",
    description: "Makan siang rumah makan Padang lintas timur",
    daysAgo: 6,
    hour: 13,
    minute: 10,
    checkpoint: "JAMBI",
  },
  {
    userId: "ridho-family",
    amount: 680000,
    category: "PENGINAPAN",
    description: "Hotel transit 1 malam dekat pusat kota",
    daysAgo: 5,
    hour: 19,
    minute: 30,
    checkpoint: "PALEMBANG",
  },
  {
    userId: "ridho-family",
    amount: 320000,
    category: "TOL",
    description: "Saldo e-Toll ruas Palembang ke Lampung",
    daysAgo: 2,
    hour: 10,
    minute: 5,
    checkpoint: "PALEMBANG",
  },
  {
    userId: "ridho-family",
    amount: 420000,
    category: "BBM",
    description: "Isi BBM rest area tol Trans Sumatera",
    daysAgo: 2,
    hour: 14,
    minute: 45,
    checkpoint: "LAMPUNG",
  },
  {
    userId: "ridho-family",
    amount: 748000,
    category: "FERI",
    description: "Tiket kapal eksekutif penyeberangan Selat Sunda",
    daysAgo: 1,
    hour: 9,
    minute: 20,
    checkpoint: "BAKAUHENI",
  },
  {
    userId: "ridho-family",
    amount: 95000,
    category: "JAJAN",
    description: "Kopi hangat, air mineral, dan roti di dermaga",
    daysAgo: 1,
    hour: 11,
    minute: 50,
    checkpoint: "MERAK",
  },
  {
    userId: "ridho-family",
    amount: 145000,
    category: "TOL",
    description: "Tol Merak menuju Jakarta dan Cibubur",
    daysAgo: 0,
    hour: 8,
    minute: 30,
    checkpoint: "MERAK",
  },
  {
    userId: "ridho-family",
    amount: 260000,
    category: "MAKAN",
    description: "Makan siang bersama setibanya di Cibubur",
    daysAgo: 0,
    hour: 12,
    minute: 15,
    checkpoint: "CIBUBUR",
  },

  // Andi Family
  {
    userId: "andi-family",
    amount: 410000,
    category: "BBM",
    description: "Isi Dexlite full tank keberangkatan",
    daysAgo: 9,
    hour: 7,
    minute: 30,
    checkpoint: "PEKANBARU",
  },
  {
    userId: "andi-family",
    amount: 185000,
    category: "MAKAN",
    description: "Makan malam pindang patin",
    daysAgo: 5,
    hour: 19,
    minute: 10,
    checkpoint: "JAMBI",
  },
  {
    userId: "andi-family",
    amount: 720000,
    category: "PENGINAPAN",
    description: "Kamar keluarga transit Palembang",
    daysAgo: 4,
    hour: 20,
    minute: 0,
    checkpoint: "PALEMBANG",
  },
  {
    userId: "andi-family",
    amount: 340000,
    category: "TOL",
    description: "Top up e-Money tol Trans Sumatera",
    daysAgo: 2,
    hour: 9,
    minute: 15,
    checkpoint: "LAMPUNG",
  },
  {
    userId: "andi-family",
    amount: 474000,
    category: "FERI",
    description: "Tiket kapal reguler golongan IVA",
    daysAgo: 1,
    hour: 10,
    minute: 0,
    checkpoint: "BAKAUHENI",
  },
  {
    userId: "andi-family",
    amount: 125000,
    category: "JAJAN",
    description: "Oleh-oleh pempek dan keripik pisang",
    daysAgo: 0,
    hour: 9,
    minute: 40,
    checkpoint: "MERAK",
  },

  // Arief Family
  {
    userId: "arief-family",
    amount: 480000,
    category: "BBM",
    description: "Pertamax Turbo awal perjalanan",
    daysAgo: 8,
    hour: 6,
    minute: 50,
    checkpoint: "PEKANBARU",
  },
  {
    userId: "arief-family",
    amount: 240000,
    category: "MAKAN",
    description: "Makan siang keluarga di rest area",
    daysAgo: 4,
    hour: 12,
    minute: 30,
    checkpoint: "PALEMBANG",
  },
  {
    userId: "arief-family",
    amount: 590000,
    category: "PENGINAPAN",
    description: "Penginapan keluarga Bandar Lampung",
    daysAgo: 2,
    hour: 18,
    minute: 45,
    checkpoint: "LAMPUNG",
  },
  {
    userId: "arief-family",
    amount: 748000,
    category: "FERI",
    description: "Tiket penyeberangan dermaga eksekutif",
    daysAgo: 1,
    hour: 8,
    minute: 30,
    checkpoint: "BAKAUHENI",
  },
  {
    userId: "arief-family",
    amount: 150000,
    category: "LAINNYA",
    description: "Cuci mobil dan cek tekanan ban",
    daysAgo: 0,
    hour: 10,
    minute: 15,
    checkpoint: "CIBUBUR",
  },

  // Hendra Family
  {
    userId: "hendra-family",
    amount: 390000,
    category: "BBM",
    description: "Isi BBM sebelum masuk lintas tengah",
    daysAgo: 7,
    hour: 7,
    minute: 0,
    checkpoint: "PEKANBARU",
  },
  {
    userId: "hendra-family",
    amount: 310000,
    category: "TOL",
    description: "Isi kartu tol Trans Sumatera",
    daysAgo: 3,
    hour: 11,
    minute: 20,
    checkpoint: "PALEMBANG",
  },
  {
    userId: "hendra-family",
    amount: 210000,
    category: "MAKAN",
    description: "Makan malam seafood dekat pelabuhan",
    daysAgo: 1,
    hour: 19,
    minute: 0,
    checkpoint: "LAMPUNG",
  },
  {
    userId: "hendra-family",
    amount: 474000,
    category: "FERI",
    description: "Tiket feri Bakauheni ke Merak",
    daysAgo: 1,
    hour: 21,
    minute: 15,
    checkpoint: "BAKAUHENI",
  },
  {
    userId: "hendra-family",
    amount: 85000,
    category: "JAJAN",
    description: "Snack anak-anak dan minuman dingin",
    daysAgo: 0,
    hour: 7,
    minute: 50,
    checkpoint: "MERAK",
  },

  // Fakhri Family
  {
    userId: "fakhri-family",
    amount: 430000,
    category: "BBM",
    description: "Full tank SPBU Pekanbaru",
    daysAgo: 6,
    hour: 8,
    minute: 0,
    checkpoint: "PEKANBARU",
  },
  {
    userId: "fakhri-family",
    amount: 640000,
    category: "PENGINAPAN",
    description: "Hotel transit 1 malam Jambi",
    daysAgo: 5,
    hour: 17,
    minute: 30,
    checkpoint: "JAMBI",
  },
  {
    userId: "fakhri-family",
    amount: 295000,
    category: "TOL",
    description: "Saldo tol ruas Kayu Agung ke Bakauheni",
    daysAgo: 2,
    hour: 13,
    minute: 0,
    checkpoint: "PALEMBANG",
  },
  {
    userId: "fakhri-family",
    amount: 748000,
    category: "FERI",
    description: "Tiket kapal eksekutif keluarga",
    daysAgo: 1,
    hour: 14,
    minute: 20,
    checkpoint: "BAKAUHENI",
  },
  {
    userId: "fakhri-family",
    amount: 190000,
    category: "MAKAN",
    description: "Makan siang soto betawi di rest area",
    daysAgo: 0,
    hour: 11,
    minute: 10,
    checkpoint: "CIBUBUR",
  },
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
