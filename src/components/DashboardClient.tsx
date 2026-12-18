"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  LayoutDashboard,
  ListFilter,
  LogOut,
  Plus,
} from "lucide-react";
import { ANALYTICS_RANGES, type AnalyticsRange } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";
import type {
  AnalyticsResponse,
  ExpenseRecord,
  FamilyUser,
} from "@/lib/types";
import { AnalyticsCharts } from "./AnalyticsCharts";
import { ExpenseLedger, type LedgerFilters } from "./ExpenseLedger";
import { ExpenseModal } from "./ExpenseModal";

interface DashboardClientProps {
  initialUser: FamilyUser;
  initialFamilies: FamilyUser[];
  initialAnalytics: AnalyticsResponse;
  initialExpenses: ExpenseRecord[];
}

export function DashboardClient({
  initialUser,
  initialFamilies,
  initialAnalytics,
  initialExpenses,
}: DashboardClientProps) {
  const router = useRouter();
  const [activeUser, setActiveUser] = useState<FamilyUser>(initialUser);
  const [range, setRange] = useState<AnalyticsRange>("7d");
  const [filters, setFilters] = useState<LedgerFilters>({
    search: "",
    category: "",
    checkpoint: "",
    dateFrom: "",
    dateTo: "",
  });

  const [analytics, setAnalytics] = useState<AnalyticsResponse>(initialAnalytics);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(initialExpenses);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [expensesLoading, setExpensesLoading] = useState(false);
  const [expensesError, setExpensesError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(
    null
  );
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [switchingFamilyId, setSwitchingFamilyId] = useState<string | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);

  const switcherRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    if (!switcherOpen) return;
    function handleOutside(e: MouseEvent) {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(e.target as Node)
      ) {
        setSwitcherOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSwitcherOpen(false);
    }
    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [switcherOpen]);

  const fetchAnalytics = useCallback(async (targetRange: AnalyticsRange) => {
    setAnalyticsLoading(true);
    try {
      const params = new URLSearchParams({ range: targetRange });
      const res = await fetch(`/api/analytics?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as AnalyticsResponse;
      setAnalytics(data);
    } catch {
      // Keep last valid analytics visible on transient error
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  const fetchExpenses = useCallback(async (currentFilters: LedgerFilters) => {
    setExpensesLoading(true);
    setExpensesError(null);
    try {
      const params = new URLSearchParams();
      if (currentFilters.search.trim()) {
        params.set("search", currentFilters.search.trim());
      }
      if (currentFilters.category) {
        params.set("category", currentFilters.category);
      }
      if (currentFilters.checkpoint) {
        params.set("checkpoint", currentFilters.checkpoint);
      }
      if (currentFilters.dateFrom) {
        params.set("dateFrom", currentFilters.dateFrom);
      }
      if (currentFilters.dateTo) {
        params.set("dateTo", currentFilters.dateTo);
      }

      const res = await fetch(`/api/expenses?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Gagal memuat pengeluaran");
      const data = (await res.json()) as { expenses: ExpenseRecord[] };
      setExpenses(data.expenses);
    } catch {
      setExpensesError("Gagal memuat daftar pengeluaran.");
    } finally {
      setExpensesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isFirstRender.current) return;
    fetchAnalytics(range);
  }, [activeUser.id, range, fetchAnalytics]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = window.setTimeout(
      () => {
        fetchExpenses(filters);
      },
      filters.search ? 180 : 0
    );
    return () => window.clearTimeout(timer);
  }, [activeUser.id, filters, fetchExpenses]);

  async function handleSwitchFamily(family: FamilyUser) {
    if (family.id === activeUser.id) {
      setSwitcherOpen(false);
      return;
    }
    setSwitchingFamilyId(family.id);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: family.id }),
      });
      if (!res.ok) return;
      setActiveUser(family);
      setSwitcherOpen(false);
      showToast(`Beralih ke ${family.name}`);
      router.refresh();
    } finally {
      setSwitchingFamilyId(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  function openQuickAdd() {
    setEditingExpense(null);
    setModalOpen(true);
  }

  function handleEditExpense(expense: ExpenseRecord) {
    setEditingExpense(expense);
    setModalOpen(true);
  }

  async function handleSavedExpense(
    _expense: ExpenseRecord,
    mode: "create" | "edit"
  ) {
    showToast(
      mode === "create"
        ? "Pengeluaran berhasil dicatat"
        : "Perubahan pengeluaran tersimpan"
    );
    await Promise.all([fetchAnalytics(range), fetchExpenses(filters)]);
  }

  async function handleDeleteExpense(id: string) {
    const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    if (!res.ok) {
      showToast("Gagal menghapus pengeluaran");
      return;
    }
    showToast("Pengeluaran telah dihapus");
    await Promise.all([fetchAnalytics(range), fetchExpenses(filters)]);
  }

  const activeRangeLabel =
    ANALYTICS_RANGES.find((r) => r.value === range)?.label ?? "7 Hari";

  return (
    <div className="min-h-dvh bg-[#F6F3EC] text-[#1B2F42] flex flex-col">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E2DCD0]">
        <div className="highway-dash w-full" aria-hidden="true" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Logo & Title (Click to return to homepage) */}
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Kembali ke halaman awal"
            title="Kembali ke halaman awal"
            className="flex items-center gap-2.5 min-w-0 text-left rounded-xl py-1 pr-2 -ml-1 pl-1 hover:bg-[#F6F3EC] active:scale-[0.98] transition-all"
          >
            <img
              src="/logo.jpg"
              alt="Logo ZZ Roadtrip Expanse Tracker"
              width={40}
              height={40}
              fetchPriority="high"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#E2DCD0] object-contain bg-white shrink-0"
            />
            <div className="min-w-0">
              <p className="font-extrabold text-sm sm:text-base tracking-tight text-[#1B2F42] truncate leading-tight">
                ZZ Roadtrip
              </p>
              <p className="text-[11px] sm:text-xs text-[#4A5B6C] truncate">
                Pekanbaru ke Cibubur
              </p>
            </div>
          </button>

          {/* Right Controls: Quick-Add (desktop) + Family Switcher */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openQuickAdd}
              className="hidden md:inline-flex min-h-[44px] px-4 rounded-xl bg-[#B84722] hover:bg-[#9E3B1B] text-white text-sm font-bold items-center gap-2 transition-all active:scale-[0.97]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Catat Pengeluaran</span>
            </button>

            {/* Family Switcher Dropdown */}
            <div ref={switcherRef} className="relative">
              <button
                type="button"
                onClick={() => setSwitcherOpen((prev) => !prev)}
                aria-expanded={switcherOpen}
                aria-haspopup="menu"
                aria-label="Ganti profil keluarga"
                className="min-h-[44px] pl-2 pr-2.5 sm:pr-3 rounded-xl border border-[#E2DCD0] bg-[#F6F3EC] hover:border-[#1B2F42] flex items-center gap-2 transition-colors active:scale-[0.98]"
              >
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                  style={{ backgroundColor: activeUser.accentColor }}
                  aria-hidden="true"
                >
                  {activeUser.initials}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#1B2F42] max-w-[100px] sm:max-w-[140px] truncate">
                  {activeUser.name}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#4A5B6C] transition-transform duration-150 ${
                    switcherOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {switcherOpen && (
                <div
                  role="menu"
                  className="animate-modal-in absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#E2DCD0] shadow-xl p-2 z-40"
                >
                  <p className="px-3 py-1.5 text-xs font-semibold text-[#4A5B6C]">
                    Ganti Akun Keluarga
                  </p>
                  <div className="space-y-1">
                    {initialFamilies.map((family) => {
                      const isCurrent = family.id === activeUser.id;
                      const isSwitching = switchingFamilyId === family.id;
                      return (
                        <button
                          key={family.id}
                          type="button"
                          role="menuitem"
                          disabled={Boolean(switchingFamilyId)}
                          onClick={() => handleSwitchFamily(family)}
                          className={`w-full min-h-[44px] px-2.5 rounded-xl flex items-center justify-between gap-2.5 text-left transition-colors ${
                            isCurrent
                              ? "bg-[#F6F3EC] font-bold text-[#1B2F42]"
                              : "hover:bg-[#F6F3EC] text-[#1B2F42]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-white text-xs font-bold"
                              style={{ backgroundColor: family.accentColor }}
                              aria-hidden="true"
                            >
                              {family.initials}
                            </span>
                            <span className="text-sm truncate">
                              {isSwitching ? "Beralih..." : family.name}
                            </span>
                          </div>
                          {isCurrent && (
                            <Check
                              className="w-4 h-4 text-[#B84722] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2 pt-2 border-t border-[#EFEBE1]">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full min-h-[44px] px-3 rounded-xl text-left text-sm font-semibold text-[#8F2D10] hover:bg-[#FDF2EE] flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>Kembali ke Halaman Login</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-28 md:pb-10 space-y-6">
        {/* Page Heading */}
        <section id="ringkasan">
          <h1 className="text-[clamp(1.45rem,3.5vw,2rem)] font-extrabold tracking-tight text-[#1B2F42] leading-tight">
            Dashboard {activeUser.name}
          </h1>
          <p className="text-sm text-[#4A5B6C] mt-1">
            Pantau total pengeluaran dan catat transaksi baru di setiap rest
            area.
          </p>
        </section>

        {/* Asymmetric KPI Summary Band */}
        <section
          aria-label="Ringkasan angka pengeluaran"
          className="grid grid-cols-1 md:grid-cols-12 gap-4"
        >
          {/* Focal KPI: Total Pengeluaran */}
          <div className="md:col-span-5 bg-[#1B2F42] text-white rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs sm:text-sm font-medium text-[#D2DBE3]">
                Total Pengeluaran ({activeRangeLabel})
              </p>
              {analytics.demoMode && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/15 text-[#F6F3EC]">
                  Preview Lokal
                </span>
              )}
            </div>

            <div className="mt-3">
              <p className="text-[clamp(1.75rem,4vw,2.4rem)] font-extrabold tabular-nums tracking-tight leading-none">
                {formatRupiah(analytics.summary.totalSpent)}
              </p>
              <p className="text-xs text-[#CBD5E1] mt-2">
                Akun aktif: {activeUser.name}
              </p>
            </div>

            <div
              className="highway-dash w-full mt-5 opacity-85"
              aria-hidden="true"
            />
          </div>

          {/* 3 Supporting KPI Tiles */}
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-white rounded-2xl border border-[#E2DCD0] p-4 flex flex-col justify-between">
              <p className="text-xs font-semibold text-[#4A5B6C]">
                Rata-rata per Hari
              </p>
              <div className="mt-3">
                <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#1B2F42]">
                  {formatRupiah(analytics.summary.averagePerDay)}
                </p>
                <p className="text-xs text-[#4A5B6C] mt-1">
                  {analytics.summary.activeDays > 0
                    ? `Dari ${analytics.summary.activeDays} hari aktif`
                    : "Belum ada hari aktif"}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E2DCD0] p-4 flex flex-col justify-between">
              <p className="text-xs font-semibold text-[#4A5B6C]">
                Kategori Terbesar
              </p>
              <div className="mt-3">
                <p className="text-xl sm:text-2xl font-extrabold text-[#1B2F42] truncate">
                  {analytics.summary.topCategory?.label ?? "-"}
                </p>
                <p className="text-xs text-[#4A5B6C] mt-1 tabular-nums">
                  {analytics.summary.topCategory
                    ? `${formatRupiah(analytics.summary.topCategory.total)} (${analytics.summary.topCategory.percentage}%)`
                    : "Belum ada transaksi"}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E2DCD0] p-4 flex flex-col justify-between">
              <p className="text-xs font-semibold text-[#4A5B6C]">
                Jumlah Transaksi
              </p>
              <div className="mt-3">
                <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#1B2F42]">
                  {analytics.summary.transactionCount}
                </p>
                <p className="text-xs text-[#4A5B6C] mt-1">
                  Catatan dalam {activeRangeLabel.toLowerCase()}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Charts */}
        <AnalyticsCharts
          analytics={analytics}
          loading={analyticsLoading}
          range={range}
          onRangeChange={setRange}
        />

        {/* Searchable & Filterable Ledger */}
        <ExpenseLedger
          expenses={expenses}
          checkpointSummary={analytics.checkpointSummary}
          loading={expensesLoading}
          error={expensesError}
          activeFamilyId={activeUser.id}
          filters={filters}
          onFiltersChange={setFilters}
          onRetry={() => fetchExpenses(filters)}
          onAddNew={openQuickAdd}
          onEdit={handleEditExpense}
          onDelete={handleDeleteExpense}
        />
      </main>

      {/* Mobile Bottom Navigation Bar with Quick-Add CTA */}
      <nav
        aria-label="Navigasi cepat mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E2DCD0] px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
      >
        <div className="max-w-md mx-auto grid grid-cols-3 items-center gap-2">
          <a
            href="#ringkasan"
            className="min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-semibold text-[#1B2F42] hover:bg-[#F6F3EC] active:scale-95 transition-all"
          >
            <LayoutDashboard className="w-5 h-5" aria-hidden="true" />
            <span>Ringkasan</span>
          </a>

          <button
            type="button"
            onClick={openQuickAdd}
            className="min-h-[48px] rounded-xl bg-[#B84722] hover:bg-[#9E3B1B] text-white shadow-md flex items-center justify-center gap-1.5 text-sm font-bold active:scale-95 transition-all"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            <span>Catat</span>
          </button>

          <a
            href="#riwayat"
            className="min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-semibold text-[#1B2F42] hover:bg-[#F6F3EC] active:scale-95 transition-all"
          >
            <ListFilter className="w-5 h-5" aria-hidden="true" />
            <span>Riwayat</span>
          </a>
        </div>
      </nav>

      {/* Quick-Add / Edit Expense Modal */}
      <ExpenseModal
        isOpen={modalOpen}
        familyName={activeUser.name}
        initialExpense={editingExpense}
        onClose={() => setModalOpen(false)}
        onSaved={handleSavedExpense}
      />

      {/* Action Confirmation Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-in fixed top-20 right-4 sm:bottom-6 sm:top-auto sm:right-6 z-50 rounded-xl bg-[#1B2F42] text-white px-4 py-3 text-sm font-semibold shadow-lg flex items-center gap-2"
        >
          <Check
            className="w-4 h-4 text-[#D99326] shrink-0"
            aria-hidden="true"
          />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
