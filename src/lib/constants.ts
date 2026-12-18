export const EXPENSE_CATEGORIES = [
  { value: "BBM", label: "BBM", color: "#C85A32" },
  { value: "TOL", label: "Tol", color: "#1D3557" },
  { value: "FERI", label: "Feri", color: "#2A7B6F" },
  { value: "MAKAN", label: "Makan", color: "#D48C29" },
  { value: "PENGINAPAN", label: "Penginapan", color: "#4D648D" },
  { value: "JAJAN", label: "Jajan", color: "#8C5E3C" },
  { value: "LAINNYA", label: "Lainnya", color: "#64748B" },
] as const;

export type CategoryValue = (typeof EXPENSE_CATEGORIES)[number]["value"];

export const CHECKPOINTS = [
  { value: "PEKANBARU", label: "Pekanbaru", order: 1 },
  { value: "JAMBI", label: "Jambi", order: 2 },
  { value: "PALEMBANG", label: "Palembang", order: 3 },
  { value: "LAMPUNG", label: "Lampung", order: 4 },
  { value: "BAKAUHENI", label: "Bakauheni", order: 5 },
  { value: "MERAK", label: "Merak", order: 6 },
  { value: "CIBUBUR", label: "Cibubur", order: 7 },
] as const;

export type CheckpointValue = (typeof CHECKPOINTS)[number]["value"];

export const ANALYTICS_RANGES = [
  { value: "1d", label: "1 Hari", shortLabel: "1H" },
  { value: "3d", label: "3 Hari", shortLabel: "3H" },
  { value: "7d", label: "7 Hari", shortLabel: "7H" },
  { value: "1m", label: "1 Bulan", shortLabel: "1B" },
] as const;

export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number]["value"];

export const CATEGORY_MAP: Record<
  CategoryValue,
  { label: string; color: string }
> = EXPENSE_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.value] = { label: item.label, color: item.color };
    return acc;
  },
  {} as Record<CategoryValue, { label: string; color: string }>
);

export const CHECKPOINT_MAP: Record<CheckpointValue, string> =
  CHECKPOINTS.reduce(
    (acc, item) => {
      acc[item.value] = item.label;
      return acc;
    },
    {} as Record<CheckpointValue, string>
  );

export const QUICK_AMOUNTS = [25000, 50000, 100000, 200000, 500000] as const;

export const TRAFFIC_CONDITIONS = [
  {
    value: "LANCAR",
    label: "Lancar",
    bgClass: "bg-[#E6F4F1]",
    textClass: "text-[#175B51]",
    dotColor: "#2A7B6F",
  },
  {
    value: "RAMAI_LANCAR",
    label: "Ramai Lancar",
    bgClass: "bg-[#FBF3E2]",
    textClass: "text-[#7A500D]",
    dotColor: "#D99326",
  },
  {
    value: "PADAT",
    label: "Padat Merayap",
    bgClass: "bg-[#FCECE6]",
    textClass: "text-[#8F3416]",
    dotColor: "#C85A32",
  },
  {
    value: "MACET",
    label: "Macet",
    bgClass: "bg-[#FADBD8]",
    textClass: "text-[#8B1E1A]",
    dotColor: "#B82622",
  },
] as const;

export type TrafficConditionValue = (typeof TRAFFIC_CONDITIONS)[number]["value"];

export const TRAFFIC_SEGMENTS = [
  {
    id: "pku-jbi",
    segment: "Pekanbaru ke Jambi",
    mapsUrl:
      "https://www.google.com/maps/dir/Pekanbaru,+Riau/Jambi/@-0.5,102.5,7z/data=!5m1!1e1",
  },
  {
    id: "jbi-plg",
    segment: "Jambi ke Palembang",
    mapsUrl:
      "https://www.google.com/maps/dir/Jambi/Palembang,+South+Sumatra/@-2.3,104.2,8z/data=!5m1!1e1",
  },
  {
    id: "plg-lpg",
    segment: "Tol Palembang ke Lampung",
    mapsUrl:
      "https://www.google.com/maps/dir/Palembang,+South+Sumatra/Bandar+Lampung,+Lampung/@-4.2,105.0,8z/data=!5m1!1e1",
  },
  {
    id: "bkh-mrk",
    segment: "Pelabuhan Bakauheni ke Merak",
    mapsUrl:
      "https://www.google.com/maps/dir/Pelabuhan+Bakauheni/Pelabuhan+Merak/@-5.9,105.9,11z/data=!5m1!1e1",
  },
  {
    id: "mrk-cbr",
    segment: "Tol Merak ke Cibubur",
    mapsUrl:
      "https://www.google.com/maps/dir/Pelabuhan+Merak/Cibubur,+East+Jakarta/@-6.2,106.4,10z/data=!5m1!1e1",
  },
] as const;
