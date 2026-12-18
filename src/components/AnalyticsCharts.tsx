"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, TrendingUp } from "lucide-react";
import { ANALYTICS_RANGES, type AnalyticsRange } from "@/lib/constants";
import { formatRupiah, formatRupiahCompact } from "@/lib/format";
import type { AnalyticsResponse } from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";

interface AnalyticsChartsProps {
  analytics: AnalyticsResponse | null;
  loading: boolean;
  range: AnalyticsRange;
  onRangeChange: (nextRange: AnalyticsRange) => void;
}

export function AnalyticsCharts({
  analytics,
  loading,
  range,
  onRangeChange,
}: AnalyticsChartsProps) {
  const [chartType, setChartType] = useState<"bar" | "area">("bar");

  const hasTimeSeriesData =
    analytics?.timeSeries.some((point) => point.total > 0) ?? false;
  const hasCategoryData = (analytics?.categoryBreakdown.length ?? 0) > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Time-Series Chart */}
      <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E2DCD0] p-4 sm:p-5 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-[#EFEBE1]">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#1B2F42]">
              Tren Pengeluaran Berdasarkan Waktu
            </h2>
            <p className="text-xs sm:text-sm text-[#4A5B6C] mt-0.5">
              Pengeluaran keluargamu dalam rentang terpilih
            </p>
          </div>

          <div className="flex items-center gap-2 self-start">
            <div
              className="inline-flex rounded-xl bg-[#F6F3EC] p-1 border border-[#E2DCD0]"
              role="group"
              aria-label="Tipe grafik waktu"
            >
              <button
                type="button"
                onClick={() => setChartType("bar")}
                aria-pressed={chartType === "bar"}
                aria-label="Tampilan grafik batang"
                className={`min-w-[40px] min-h-[36px] px-2.5 rounded-lg flex items-center justify-center transition-colors ${
                  chartType === "bar"
                    ? "bg-[#1B2F42] text-white"
                    : "text-[#4A5B6C] hover:text-[#1B2F42]"
                }`}
              >
                <BarChart3 className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setChartType("area")}
                aria-pressed={chartType === "area"}
                aria-label="Tampilan grafik garis"
                className={`min-w-[40px] min-h-[36px] px-2.5 rounded-lg flex items-center justify-center transition-colors ${
                  chartType === "area"
                    ? "bg-[#1B2F42] text-white"
                    : "text-[#4A5B6C] hover:text-[#1B2F42]"
                }`}
              >
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Range Filter Controls */}
        <div
          className="mt-4 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter rentang waktu grafik"
        >
          {ANALYTICS_RANGES.map((item) => {
            const active = range === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onRangeChange(item.value)}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all active:scale-[0.97] ${
                  active
                    ? "bg-[#1B2F42] text-white border-[#1B2F42]"
                    : "bg-[#F6F3EC] text-[#1B2F42] border-[#E2DCD0] hover:border-[#1B2F42]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Chart Body */}
        <div className="mt-4 h-[250px] sm:h-[280px] w-full min-w-0">
          {loading ? (
            <div
              className="h-full w-full rounded-xl bg-[#F6F3EC] animate-pulse flex items-center justify-center text-sm text-[#4A5B6C]"
              aria-busy="true"
            >
              Memuat grafik pengeluaran...
            </div>
          ) : !hasTimeSeriesData ? (
            <div className="h-full w-full rounded-xl bg-[#F6F3EC] border border-dashed border-[#D8D1C4] flex flex-col items-center justify-center px-4 text-center">
              <p className="text-sm font-semibold text-[#1B2F42]">
                Belum ada pengeluaran pada rentang{" "}
                {ANALYTICS_RANGES.find((r) => r.value === range)?.label}
              </p>
              <p className="text-xs text-[#4A5B6C] mt-1">
                Coba pilih rentang 7 Hari atau 1 Bulan, atau catat transaksi
                baru.
              </p>
            </div>
          ) : chartType === "bar" ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics?.timeSeries ?? []}
                margin={{ top: 10, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#E8E2D6"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#4A5B6C", fontSize: 12 }}
                  axisLine={{ stroke: "#E2DCD0" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) =>
                    v === 0 ? "0" : formatRupiahCompact(v).replace("Rp ", "")
                  }
                  tick={{ fill: "#4A5B6C", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip
                  cursor={{ fill: "#F6F3EC" }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const point = payload[0].payload as {
                      total: number;
                      count: number;
                    };
                    return (
                      <div className="rounded-xl bg-[#1B2F42] text-white px-3.5 py-2.5 text-xs shadow-lg">
                        <p className="font-semibold text-[#F6F3EC]">{label}</p>
                        <p className="text-sm font-bold tabular-nums mt-0.5">
                          {formatRupiah(point.total)}
                        </p>
                        <p className="text-[#CBD5E1] mt-0.5">
                          {point.count} transaksi
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="total"
                  fill="#B84722"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={analytics?.timeSeries ?? []}
                margin={{ top: 10, right: 8, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="zzTerracottaFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#B84722" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#B84722" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#E8E2D6"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#4A5B6C", fontSize: 12 }}
                  axisLine={{ stroke: "#E2DCD0" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) =>
                    v === 0 ? "0" : formatRupiahCompact(v).replace("Rp ", "")
                  }
                  tick={{ fill: "#4A5B6C", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const point = payload[0].payload as {
                      total: number;
                      count: number;
                    };
                    return (
                      <div className="rounded-xl bg-[#1B2F42] text-white px-3.5 py-2.5 text-xs shadow-lg">
                        <p className="font-semibold text-[#F6F3EC]">{label}</p>
                        <p className="text-sm font-bold tabular-nums mt-0.5">
                          {formatRupiah(point.total)}
                        </p>
                        <p className="text-[#CBD5E1] mt-0.5">
                          {point.count} transaksi
                        </p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="#B84722"
                  strokeWidth={2.5}
                  fill="url(#zzTerracottaFill)"
                  activeDot={{
                    r: 5,
                    fill: "#1B2F42",
                    stroke: "#FFFFFF",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Category Proportion Donut + Breakdown List */}
      <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E2DCD0] p-4 sm:p-5 min-w-0 flex flex-col">
        <div className="pb-4 border-b border-[#EFEBE1]">
          <h2 className="text-base sm:text-lg font-bold text-[#1B2F42]">
            Proporsi per Kategori
          </h2>
          <p className="text-xs sm:text-sm text-[#4A5B6C] mt-0.5">
            Pembagian pos pengeluaran pada rentang terpilih
          </p>
        </div>

        {loading ? (
          <div
            className="mt-4 flex-1 min-h-[260px] rounded-xl bg-[#F6F3EC] animate-pulse flex items-center justify-center text-sm text-[#4A5B6C]"
            aria-busy="true"
          >
            Memuat proporsi kategori...
          </div>
        ) : !hasCategoryData ? (
          <div className="mt-4 flex-1 min-h-[260px] rounded-xl bg-[#F6F3EC] border border-dashed border-[#D8D1C4] flex flex-col items-center justify-center px-4 text-center">
            <p className="text-sm font-semibold text-[#1B2F42]">
              Belum ada proporsi kategori
            </p>
            <p className="text-xs text-[#4A5B6C] mt-1">
              Grafik kategori akan muncul otomatis setelah ada transaksi.
            </p>
          </div>
        ) : (
          <div className="mt-3 flex-1 flex flex-col justify-between gap-4">
            <div className="h-[175px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics!.categoryBreakdown}
                    dataKey="total"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={2}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {analytics!.categoryBreakdown.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const item = payload[0].payload as {
                        label: string;
                        total: number;
                        percentage: number;
                      };
                      return (
                        <div className="rounded-xl bg-[#1B2F42] text-white px-3 py-2 text-xs shadow-lg">
                          <p className="font-semibold">{item.label}</p>
                          <p className="font-bold tabular-nums mt-0.5">
                            {formatRupiah(item.total)} ({item.percentage}%)
                          </p>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul className="space-y-2.5">
              {analytics!.categoryBreakdown.map((item) => (
                <li
                  key={item.category}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-white"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    >
                      <CategoryIcon
                        category={item.category}
                        className="w-3.5 h-3.5"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-[#1B2F42] truncate leading-tight">
                        {item.label}
                      </p>
                      <p className="text-xs text-[#4A5B6C]">
                        {item.count} transaksi
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-bold tabular-nums text-[#1B2F42]">
                      {formatRupiah(item.total)}
                    </p>
                    <p className="text-xs font-medium text-[#4A5B6C] tabular-nums">
                      {item.percentage}%
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
