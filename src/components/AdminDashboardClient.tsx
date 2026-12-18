"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  Download,
  ExternalLink,
  Loader2,
  LogOut,
  Navigation,
  Pencil,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  CATEGORY_MAP,
  CHECKPOINT_MAP,
  CHECKPOINTS,
  EXPENSE_CATEGORIES,
  type CategoryValue,
  type CheckpointValue,
} from "@/lib/constants";
import {
  formatDateTimeID,
  formatNumberInput,
  formatRupiah,
  parseFormattedAmount,
  toLocalDateTimeInputValue,
} from "@/lib/format";
import type {
  ExpenseRecord,
  FamilyUser,
  TrafficStatusRecord,
} from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";
import { TrafficStatusBoard } from "./TrafficStatusBoard";

interface AdminDashboardClientProps {
  initialFamilies: FamilyUser[];
  initialExpenses: ExpenseRecord[];
  initialTraffic: TrafficStatusRecord[];
  demoMode: boolean;
}

const ACCENT_PRESETS = [
  "#1D3557",
  "#C85A32",
  "#2A7B6F",
  "#B87A1E",
  "#5B4B73",
  "#2B6CB0",
  "#9B2C2C",
] as const;

export function AdminDashboardClient({
  initialFamilies,
  initialExpenses,
  initialTraffic,
  demoMode,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"expenses" | "families" | "traffic">(
    "expenses"
  );
  const [families, setFamilies] = useState<FamilyUser[]>(initialFamilies);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(initialExpenses);
  const [traffic, setTraffic] = useState<TrafficStatusRecord[]>(initialTraffic);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Expenses filter & actions
  const [familyFilter, setFamilyFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmDeleteExpId, setConfirmDeleteExpId] = useState<string | null>(
    null
  );

  // Add Expense form state (Admin can add for any family)
  const [addExpOpen, setAddExpOpen] = useState(false);
  const [expUserId, setExpUserId] = useState(initialFamilies[0]?.id ?? "");
  const [expAmount, setExpAmount] = useState("");
  const [expCategory, setExpCategory] = useState<CategoryValue>("BBM");
  const [expDescription, setExpDescription] = useState("");
  const [expDate, setExpDate] = useState(toLocalDateTimeInputValue(new Date()));
  const [expCheckpoint, setExpCheckpoint] = useState<CheckpointValue | "">("");
  const [expSaving, setExpSaving] = useState(false);
  const [expError, setExpError] = useState<string | null>(null);

  // Family create / edit state
  const [familyModalOpen, setFamilyModalOpen] = useState(false);
  const [editingFamily, setEditingFamily] = useState<FamilyUser | null>(null);
  const [famName, setFamName] = useState("");
  const [famInitials, setFamInitials] = useState("");
  const [famColor, setFamColor] = useState<string>(ACCENT_PRESETS[0]);
  const [famSaving, setFamSaving] = useState(false);
  const [famError, setFamError] = useState<string | null>(null);
  const [confirmDeleteFamId, setConfirmDeleteFamId] = useState<string | null>(
    null
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const reloadAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setFamilies(data.families);
      setExpenses(data.expenses);
      setTraffic(data.traffic);
    } finally {
      setRefreshing(false);
    }
  }, [router]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  // Filtered expenses
  const filteredExpenses = expenses.filter((item) => {
    if (familyFilter && item.userId !== familyFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const fam = item.user?.name.toLowerCase() ?? "";
      const cat = CATEGORY_MAP[item.category].label.toLowerCase();
      const cp = item.checkpoint
        ? CHECKPOINT_MAP[item.checkpoint].toLowerCase()
        : "";
      if (
        !item.description.toLowerCase().includes(q) &&
        !fam.includes(q) &&
        !cat.includes(q) &&
        !cp.includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const grandTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
  const filteredTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  function handleExportCsv() {
    const headers = [
      "Tanggal",
      "Keluarga",
      "Kategori",
      "Deskripsi",
      "Checkpoint",
      "Nominal (Rp)",
    ];
    const rows = filteredExpenses.map((item) => [
      formatDateTimeID(item.date),
      item.user?.name ?? item.userId,
      CATEGORY_MAP[item.category].label,
      item.description.replace(/"/g, '""'),
      item.checkpoint ? CHECKPOINT_MAP[item.checkpoint] : "-",
      String(item.amount),
    ]);

    const csvLines = [
      headers.join(","),
      ...rows.map((r) => r.map((cell) => `"${cell}"`).join(",")),
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `zz-roadtrip-pengeluaran-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Export CSV (${filteredExpenses.length} baris) selesai`);
  }

  async function handleResetExpenses() {
    setResetting(true);
    try {
      const query = familyFilter
        ? `?userId=${encodeURIComponent(familyFilter)}`
        : "";
      const res = await fetch(`/api/admin/expenses${query}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Gagal mengosongkan pengeluaran");
        return;
      }
      const data = await res.json();
      setConfirmReset(false);
      await reloadAll();
      showToast(`${data.deletedCount} catatan pengeluaran dihapus`);
    } finally {
      setResetting(false);
    }
  }

  async function handleDeleteExpense(id: string) {
    const res = await fetch(`/api/admin/expenses/${id}`, { method: "DELETE" });
    if (!res.ok) {
      showToast("Gagal menghapus pengeluaran");
      return;
    }
    setConfirmDeleteExpId(null);
    await reloadAll();
    showToast("Pengeluaran dihapus");
  }

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    setExpError(null);
    const amount = parseFormattedAmount(expAmount);
    if (!expUserId) {
      setExpError("Pilih keluarga terlebih dahulu.");
      return;
    }
    if (amount < 100) {
      setExpError("Nominal minimal Rp 100.");
      return;
    }
    if (expDescription.trim().length < 2) {
      setExpError("Catatan minimal 2 karakter.");
      return;
    }

    setExpSaving(true);
    try {
      const res = await fetch("/api/admin/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: expUserId,
          amount,
          category: expCategory,
          description: expDescription.trim(),
          date: new Date(expDate).toISOString(),
          checkpoint: expCheckpoint || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExpError(data.error ?? "Gagal menambah pengeluaran.");
        return;
      }
      setAddExpOpen(false);
      setExpAmount("");
      setExpDescription("");
      setExpCheckpoint("");
      await reloadAll();
      showToast("Pengeluaran berhasil ditambahkan");
    } finally {
      setExpSaving(false);
    }
  }

  function openNewFamilyModal() {
    setEditingFamily(null);
    setFamName("");
    setFamInitials("");
    setFamColor(ACCENT_PRESETS[families.length % ACCENT_PRESETS.length]);
    setFamError(null);
    setFamilyModalOpen(true);
  }

  function openEditFamilyModal(fam: FamilyUser) {
    setEditingFamily(fam);
    setFamName(fam.name);
    setFamInitials(fam.initials);
    setFamColor(fam.accentColor);
    setFamError(null);
    setFamilyModalOpen(true);
  }

  async function handleSaveFamily(e: React.FormEvent) {
    e.preventDefault();
    setFamError(null);
    if (famName.trim().length < 2) {
      setFamError("Nama keluarga minimal 2 karakter.");
      return;
    }
    const initials =
      famInitials.trim().toUpperCase().slice(0, 2) ||
      famName.trim().slice(0, 2).toUpperCase();

    setFamSaving(true);
    try {
      const url = editingFamily
        ? `/api/admin/families/${editingFamily.id}`
        : "/api/admin/families";
      const method = editingFamily ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: famName.trim(),
          initials,
          accentColor: famColor,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFamError(data.error ?? "Gagal menyimpan profil keluarga.");
        return;
      }
      setFamilyModalOpen(false);
      await reloadAll();
      showToast(
        editingFamily
          ? `Profil ${famName.trim()} diperbarui`
          : `Keluarga ${famName.trim()} ditambahkan`
      );
    } finally {
      setFamSaving(false);
    }
  }

  async function handleDeleteFamily(id: string) {
    const res = await fetch(`/api/admin/families/${id}`, { method: "DELETE" });
    if (!res.ok) {
      showToast("Gagal menghapus profil keluarga");
      return;
    }
    setConfirmDeleteFamId(null);
    if (familyFilter === id) setFamilyFilter("");
    await reloadAll();
    showToast("Profil keluarga dihapus");
  }

  return (
    <div className="min-h-dvh bg-[#F6F3EC] text-[#1B2F42] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#1B2F42] text-white">
        <div className="highway-dash w-full" aria-hidden="true" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white p-0.5 shrink-0 flex items-center justify-center">
              <img
                src="/logo.jpg"
                alt="Logo ZZ Roadtrip"
                width={34}
                height={34}
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <ShieldCheck
                  className="w-4 h-4 text-[#D99326] shrink-0"
                  aria-hidden="true"
                />
                <p className="font-extrabold text-sm sm:text-base truncate">
                  Panel Admin ZZ Roadtrip
                </p>
              </div>
              <p className="text-[11px] text-[#CBD5E1] truncate">
                {demoMode ? "Mode Preview Lokal" : "Terhubung ke PostgreSQL"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <span className="hidden sm:inline">Web Utama</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[40px] px-3 rounded-xl bg-[#B84722] hover:bg-[#9E3B1B] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Top Summary Bar */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="bg-white rounded-2xl border border-[#E2DCD0] p-4">
            <p className="text-xs font-semibold text-[#4A5B6C]">
              Total Pengeluaran Semua Keluarga
            </p>
            <p className="text-2xl font-extrabold tabular-nums text-[#1B2F42] mt-1.5">
              {formatRupiah(grandTotal)}
            </p>
            <p className="text-xs text-[#4A5B6C] mt-0.5 tabular-nums">
              {expenses.length} total transaksi
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2DCD0] p-4">
            <p className="text-xs font-semibold text-[#4A5B6C]">
              Jumlah Profil Keluarga
            </p>
            <p className="text-2xl font-extrabold tabular-nums text-[#1B2F42] mt-1.5">
              {families.length}
            </p>
            <p className="text-xs text-[#4A5B6C] mt-0.5">
              Aktif di halaman login
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2DCD0] p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#4A5B6C]">
                Sinkronisasi Data
              </p>
              <p className="text-sm font-bold text-[#1B2F42] mt-1">
                {demoMode ? "Preview Lokal" : "PostgreSQL Live"}
              </p>
            </div>
            <button
              type="button"
              onClick={reloadAll}
              disabled={refreshing}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#F6F3EC] hover:bg-[#EFEBE1] border border-[#E2DCD0] text-xs font-bold text-[#1B2F42] inline-flex items-center gap-1.5"
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Muat Ulang</span>
            </button>
          </div>
        </section>

        {/* Admin Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Menu panel admin"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "expenses"}
            onClick={() => setTab("expenses")}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-2 border transition-colors ${
              tab === "expenses"
                ? "bg-[#1B2F42] text-white border-[#1B2F42]"
                : "bg-white text-[#1B2F42] border-[#E2DCD0] hover:border-[#1B2F42]"
            }`}
          >
            <Receipt className="w-4 h-4" aria-hidden="true" />
            <span>Semua Pengeluaran ({expenses.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === "families"}
            onClick={() => setTab("families")}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-2 border transition-colors ${
              tab === "families"
                ? "bg-[#1B2F42] text-white border-[#1B2F42]"
                : "bg-white text-[#1B2F42] border-[#E2DCD0] hover:border-[#1B2F42]"
            }`}
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>Kelola Keluarga ({families.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === "traffic"}
            onClick={() => setTab("traffic")}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-2 border transition-colors ${
              tab === "traffic"
                ? "bg-[#1B2F42] text-white border-[#1B2F42]"
                : "bg-white text-[#1B2F42] border-[#E2DCD0] hover:border-[#1B2F42]"
            }`}
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            <span>Arus Lalu Lintas ({traffic.length})</span>
          </button>
        </div>

        {/* TAB 1: EXPENSES */}
        {tab === "expenses" && (
          <div className="space-y-4">
            {/* Per-family quick summary strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {families.map((fam) => {
                const active = familyFilter === fam.id;
                return (
                  <button
                    key={fam.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFamilyFilter(active ? "" : fam.id)}
                    className={`text-left rounded-xl p-3 border transition-all active:scale-[0.98] ${
                      active
                        ? "bg-[#1B2F42] text-white border-[#1B2F42]"
                        : "bg-white text-[#1B2F42] border-[#E2DCD0] hover:border-[#1B2F42]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-md shrink-0 flex items-center justify-center text-white text-[11px] font-bold"
                        style={{ backgroundColor: fam.accentColor }}
                        aria-hidden="true"
                      >
                        {fam.initials}
                      </span>
                      <span className="text-xs font-bold truncate">
                        {fam.name}
                      </span>
                    </div>
                    <p className="text-sm font-extrabold tabular-nums mt-2">
                      {formatRupiah(fam.totalSpent ?? 0)}
                    </p>
                    <p
                      className={`text-[11px] tabular-nums ${
                        active ? "text-[#CBD5E1]" : "text-[#4A5B6C]"
                      }`}
                    >
                      {fam.expenseCount ?? 0} transaksi
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Toolbar */}
            <section className="bg-white rounded-2xl border border-[#E2DCD0] overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-[#EFEBE1] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#1B2F42]">
                      Daftar Pengeluaran{" "}
                      {familyFilter
                        ? `(${families.find((f) => f.id === familyFilter)?.name ?? ""})`
                        : "(Semua Keluarga)"}
                    </h2>
                    <p className="text-xs text-[#4A5B6C] tabular-nums">
                      Menampilkan {filteredExpenses.length} catatan · Total{" "}
                      {formatRupiah(filteredTotal)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setExpUserId(familyFilter || families[0]?.id || "");
                        setExpDate(toLocalDateTimeInputValue(new Date()));
                        setExpError(null);
                        setAddExpOpen(true);
                      }}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#B84722] hover:bg-[#9E3B1B] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Tambah</span>
                    </button>

                    <button
                      type="button"
                      disabled={filteredExpenses.length === 0}
                      onClick={handleExportCsv}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#F6F3EC] hover:bg-[#EFEBE1] border border-[#E2DCD0] text-xs sm:text-sm font-semibold text-[#1B2F42] inline-flex items-center gap-1.5 disabled:opacity-40"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Export CSV</span>
                    </button>

                    {!confirmReset ? (
                      <button
                        type="button"
                        disabled={filteredExpenses.length === 0}
                        onClick={() => setConfirmReset(true)}
                        className="min-h-[42px] px-3.5 rounded-xl border border-[#E7B5A5] bg-[#FDF2EE] hover:bg-[#FADBD8] text-xs sm:text-sm font-semibold text-[#8F2D10] inline-flex items-center gap-1.5 disabled:opacity-40"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {familyFilter ? "Kosongkan Keluarga Ini" : "Kosongkan Semua"}
                        </span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={resetting}
                          onClick={handleResetExpenses}
                          className="min-h-[42px] px-3 rounded-xl bg-[#B82622] text-white text-xs font-bold"
                        >
                          {resetting ? "Menghapus..." : "Ya, Hapus Semua"}
                        </button>
                        <button
                          type="button"
                          disabled={resetting}
                          onClick={() => setConfirmReset(false)}
                          className="min-h-[42px] px-3 rounded-xl border border-[#E2DCD0] bg-white text-xs font-semibold text-[#1B2F42]"
                        >
                          Batal
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Search & family select */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-7 relative">
                    <label htmlFor="admin-search" className="sr-only">
                      Cari pengeluaran
                    </label>
                    <Search
                      className="pointer-events-none w-4 h-4 text-[#4A5B6C] absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-search"
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari deskripsi, keluarga, kategori, atau checkpoint..."
                      className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[#F6F3EC] border border-[#E2DCD0] text-sm text-[#1B2F42] focus:bg-white focus:border-[#1B2F42]"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label htmlFor="admin-family-filter" className="sr-only">
                      Filter keluarga
                    </label>
                    <select
                      id="admin-family-filter"
                      value={familyFilter}
                      onChange={(e) => setFamilyFilter(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[#F6F3EC] border border-[#E2DCD0] text-sm font-medium text-[#1B2F42] focus:bg-white focus:border-[#1B2F42]"
                    >
                      <option value="">Semua Keluarga</option>
                      {families.map((fam) => (
                        <option key={fam.id} value={fam.id}>
                          {fam.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Expense Rows */}
              <div className="divide-y divide-[#EFEBE1]">
                {filteredExpenses.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm font-bold text-[#1B2F42]">
                      Belum ada pengeluaran tercatat
                    </p>
                    <p className="text-xs text-[#4A5B6C] mt-1">
                      Semua catatan pengeluaran masih kosong atau tidak cocok
                      dengan filter.
                    </p>
                  </div>
                ) : (
                  filteredExpenses.map((item) => {
                    const cat = CATEGORY_MAP[item.category];
                    const isConfirm = confirmDeleteExpId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="px-4 sm:px-5 py-3.5 flex items-start justify-between gap-3 hover:bg-[#FAF8F4]"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span
                            className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center text-white mt-0.5"
                            style={{ backgroundColor: cat.color }}
                            aria-hidden="true"
                          >
                            <CategoryIcon
                              category={item.category}
                              className="w-4 h-4"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#1B2F42] break-words">
                              {item.description}
                            </p>
                            <p className="text-xs text-[#4A5B6C] mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span className="font-bold text-[#1B2F42]">
                                {item.user?.name ?? item.userId}
                              </span>
                              <span>·</span>
                              <span>{cat.label}</span>
                              {item.checkpoint && (
                                <>
                                  <span>·</span>
                                  <span>{CHECKPOINT_MAP[item.checkpoint]}</span>
                                </>
                              )}
                              <span>·</span>
                              <span className="tabular-nums">
                                {formatDateTimeID(item.date)}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 flex flex-col items-end gap-1.5">
                          <p className="text-sm font-extrabold tabular-nums text-[#1B2F42]">
                            {formatRupiah(item.amount)}
                          </p>
                          {!isConfirm ? (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteExpId(item.id)}
                              aria-label={`Hapus pengeluaran ${item.description}`}
                              className="min-w-[38px] min-h-[38px] rounded-lg text-[#4A5B6C] hover:text-[#B84722] hover:bg-[#FDF2EE] flex items-center justify-center"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          ) : (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteExpense(item.id)}
                                className="min-h-[36px] px-2.5 rounded-lg bg-[#B84722] text-white text-xs font-bold"
                              >
                                Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteExpId(null)}
                                aria-label="Batal hapus"
                                className="min-w-[36px] min-h-[36px] rounded-lg border border-[#E2DCD0] flex items-center justify-center"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: MANAGE FAMILIES */}
        {tab === "families" && (
          <section className="bg-white rounded-2xl border border-[#E2DCD0] overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#EFEBE1] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#1B2F42]">
                  Kelola Profil Keluarga
                </h2>
                <p className="text-xs sm:text-sm text-[#4A5B6C] mt-0.5">
                  Tambah, ubah nama/warna, atau hapus profil yang muncul di
                  halaman login.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewFamilyModal}
                className="min-h-[44px] px-4 rounded-xl bg-[#B84722] hover:bg-[#9E3B1B] text-white text-sm font-bold inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Tambah Keluarga</span>
              </button>
            </div>

            <div className="divide-y divide-[#EFEBE1]">
              {families.map((fam) => {
                const isConfirm = confirmDeleteFamId === fam.id;
                return (
                  <div
                    key={fam.id}
                    className="px-4 sm:px-5 py-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center text-white font-bold text-sm"
                        style={{ backgroundColor: fam.accentColor }}
                        aria-hidden="true"
                      >
                        {fam.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-base text-[#1B2F42] truncate">
                          {fam.name}
                        </p>
                        <p className="text-xs text-[#4A5B6C] tabular-nums">
                          {fam.expenseCount ?? 0} transaksi ·{" "}
                          {formatRupiah(fam.totalSpent ?? 0)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditFamilyModal(fam)}
                        className="min-h-[42px] px-3 rounded-xl border border-[#E2DCD0] bg-[#F6F3EC] hover:border-[#1B2F42] text-xs font-semibold text-[#1B2F42] inline-flex items-center gap-1.5"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      {!isConfirm ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteFamId(fam.id)}
                          className="min-h-[42px] px-3 rounded-xl border border-[#E7B5A5] bg-[#FDF2EE] text-xs font-semibold text-[#8F2D10] inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteFamily(fam.id)}
                            className="min-h-[42px] px-3 rounded-xl bg-[#B82622] text-white text-xs font-bold"
                          >
                            Ya, Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteFamId(null)}
                            className="min-h-[42px] px-2.5 rounded-xl border border-[#E2DCD0] text-xs font-semibold"
                          >
                            Batal
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: TRAFFIC */}
        {tab === "traffic" && (
          <div className="-mt-8">
            <TrafficStatusBoard initialStatuses={traffic} families={families} />
          </div>
        )}
      </main>

      {/* Modal: Add Expense (Admin) */}
      {addExpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1B2F42]/55 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-add-exp-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !expSaving) setAddExpOpen(false);
          }}
        >
          <div className="animate-sheet-up sm:animate-modal-in w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl border border-[#E2DCD0] shadow-2xl">
            <div className="px-5 py-4 border-b border-[#E2DCD0] flex items-center justify-between">
              <h3
                id="admin-add-exp-title"
                className="text-base sm:text-lg font-bold text-[#1B2F42]"
              >
                Tambah Pengeluaran (Admin)
              </h3>
              <button
                type="button"
                onClick={() => setAddExpOpen(false)}
                aria-label="Tutup form"
                className="w-10 h-10 rounded-xl bg-[#F6F3EC] flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddExpense} className="p-5 space-y-4" noValidate>
              {expError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-[#FDF2EE] border border-[#E7B5A5] px-3.5 py-2.5 text-sm text-[#8F2D10]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{expError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-exp-family"
                  className="block text-sm font-semibold mb-1.5"
                >
                  Keluarga
                </label>
                <select
                  id="admin-exp-family"
                  value={expUserId}
                  onChange={(e) => setExpUserId(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#D8D1C4] text-sm"
                >
                  {families.map((fam) => (
                    <option key={fam.id} value={fam.id}>
                      {fam.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="admin-exp-amount"
                    className="block text-sm font-semibold mb-1.5"
                  >
                    Nominal (Rp)
                  </label>
                  <input
                    id="admin-exp-amount"
                    type="text"
                    inputMode="numeric"
                    value={expAmount}
                    onChange={(e) => setExpAmount(formatNumberInput(e.target.value))}
                    placeholder="150.000"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#D8D1C4] text-sm font-bold tabular-nums"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-exp-category"
                    className="block text-sm font-semibold mb-1.5"
                  >
                    Kategori
                  </label>
                  <select
                    id="admin-exp-category"
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as CategoryValue)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#D8D1C4] text-sm"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-exp-desc"
                  className="block text-sm font-semibold mb-1.5"
                >
                  Catatan / Deskripsi
                </label>
                <input
                  id="admin-exp-desc"
                  type="text"
                  value={expDescription}
                  onChange={(e) => setExpDescription(e.target.value)}
                  placeholder="Contoh: Isi BBM SPBU Rest Area"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#D8D1C4] text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="admin-exp-date"
                    className="block text-sm font-semibold mb-1.5"
                  >
                    Tanggal & Jam
                  </label>
                  <input
                    id="admin-exp-date"
                    type="datetime-local"
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full min-h-[46px] px-3 rounded-xl border border-[#D8D1C4] text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-exp-cp"
                    className="block text-sm font-semibold mb-1.5"
                  >
                    Checkpoint (Opsional)
                  </label>
                  <select
                    id="admin-exp-cp"
                    value={expCheckpoint}
                    onChange={(e) =>
                      setExpCheckpoint(e.target.value as CheckpointValue | "")
                    }
                    className="w-full min-h-[46px] px-3 rounded-xl border border-[#D8D1C4] text-sm"
                  >
                    <option value="">Tanpa lokasi</option>
                    {CHECKPOINTS.map((cp) => (
                      <option key={cp.value} value={cp.value}>
                        {cp.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddExpOpen(false)}
                  className="min-h-[46px] px-4 rounded-xl border border-[#D8D1C4] text-sm font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={expSaving}
                  className="min-h-[46px] px-5 rounded-xl bg-[#B84722] text-white text-sm font-bold inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {expSaving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Create / Edit Family */}
      {familyModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1B2F42]/55 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-family-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !famSaving)
              setFamilyModalOpen(false);
          }}
        >
          <div className="animate-sheet-up sm:animate-modal-in w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#E2DCD0] shadow-2xl">
            <div className="px-5 py-4 border-b border-[#E2DCD0] flex items-center justify-between">
              <h3
                id="admin-family-modal-title"
                className="text-base sm:text-lg font-bold text-[#1B2F42]"
              >
                {editingFamily ? "Edit Profil Keluarga" : "Tambah Keluarga Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setFamilyModalOpen(false)}
                aria-label="Tutup form keluarga"
                className="w-10 h-10 rounded-xl bg-[#F6F3EC] flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveFamily} className="p-5 space-y-4" noValidate>
              {famError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-[#FDF2EE] border border-[#E7B5A5] px-3.5 py-2.5 text-sm text-[#8F2D10]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{famError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-fam-name"
                  className="block text-sm font-semibold mb-1.5"
                >
                  Nama Keluarga
                </label>
                <input
                  id="admin-fam-name"
                  type="text"
                  value={famName}
                  onChange={(e) => setFamName(e.target.value)}
                  placeholder="Contoh: Budi Family"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#D8D1C4] text-sm"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="admin-fam-initials"
                  className="block text-sm font-semibold mb-1.5"
                >
                  Inisial Avatar (1 sampai 2 huruf)
                </label>
                <input
                  id="admin-fam-initials"
                  type="text"
                  maxLength={2}
                  value={famInitials}
                  onChange={(e) => setFamInitials(e.target.value.toUpperCase())}
                  placeholder="Contoh: BF"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#D8D1C4] text-sm uppercase font-bold"
                />
              </div>

              <fieldset>
                <legend className="text-sm font-semibold mb-2">
                  Warna Avatar
                </legend>
                <div className="flex flex-wrap gap-2">
                  {ACCENT_PRESETS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setFamColor(hex)}
                      aria-label={`Pilih warna ${hex}`}
                      aria-pressed={famColor === hex}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform active:scale-95 ${
                        famColor === hex
                          ? "ring-2 ring-offset-2 ring-[#1B2F42]"
                          : ""
                      }`}
                      style={{ backgroundColor: hex }}
                    >
                      {famColor === hex && (
                        <Check className="w-4 h-4 text-white" aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFamilyModalOpen(false)}
                  className="min-h-[46px] px-4 rounded-xl border border-[#D8D1C4] text-sm font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={famSaving}
                  className="min-h-[46px] px-5 rounded-xl bg-[#1B2F42] text-white text-sm font-bold inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {famSaving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-in fixed bottom-5 right-4 sm:right-6 z-50 rounded-xl bg-[#1B2F42] text-white px-4 py-3 text-sm font-semibold shadow-lg flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-[#D99326] shrink-0" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
