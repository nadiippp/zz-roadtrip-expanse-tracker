"use client";

import { useState } from "react";
import {
  AlertCircle,
  Calendar,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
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
import { formatDateTimeID, formatRupiah, formatRupiahCompact } from "@/lib/format";
import type { CheckpointSummaryItem, ExpenseRecord } from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";

export interface LedgerFilters {
  search: string;
  category: CategoryValue | "";
  checkpoint: CheckpointValue | "";
  dateFrom: string;
  dateTo: string;
}

interface ExpenseLedgerProps {
  expenses: ExpenseRecord[];
  checkpointSummary: CheckpointSummaryItem[];
  loading: boolean;
  error: string | null;
  activeFamilyId: string;
  filters: LedgerFilters;
  onFiltersChange: (next: LedgerFilters) => void;
  onRetry: () => void;
  onAddNew: () => void;
  onEdit: (expense: ExpenseRecord) => void;
  onDelete: (id: string) => Promise<void>;
}

export function ExpenseLedger({
  expenses,
  checkpointSummary,
  loading,
  error,
  activeFamilyId,
  filters,
  onFiltersChange,
  onRetry,
  onAddNew,
  onEdit,
  onDelete,
}: ExpenseLedgerProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const hasActiveFilter = Boolean(
    filters.search ||
      filters.category ||
      filters.checkpoint ||
      filters.dateFrom ||
      filters.dateTo
  );

  function resetFilters() {
    onFiltersChange({
      search: "",
      category: "",
      checkpoint: "",
      dateFrom: "",
      dateTo: "",
    });
  }

  async function handleConfirmDelete(id: string) {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  }

  const cpStatMap = new Map(
    checkpointSummary.map((item) => [item.checkpoint, item])
  );

  return (
    <section
      id="riwayat"
      aria-labelledby="riwayat-heading"
      className="bg-white rounded-2xl border border-[#E2DCD0] overflow-hidden"
    >
      {/* Header + Route Checkpoint Strip */}
      <div className="p-4 sm:p-5 border-b border-[#EFEBE1]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="riwayat-heading"
              className="text-base sm:text-lg font-bold text-[#1B2F42]"
            >
              Riwayat Pengeluaran
            </h2>
            <p className="text-xs sm:text-sm text-[#4A5B6C] mt-0.5">
              Ketuk checkpoint rute atau cari transaksi di bawah
            </p>
          </div>

          <span className="text-xs font-semibold text-[#4A5B6C] tabular-nums">
            {expenses.length} catatan ditampilkan
          </span>
        </div>

        {/* Interactive Route Checkpoint Strip */}
        <div className="mt-4">
          <div className="highway-dash-subtle w-full mb-3" aria-hidden="true" />
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter berdasarkan checkpoint rute"
          >
            {CHECKPOINTS.map((cp) => {
              const stat = cpStatMap.get(cp.value);
              const active = filters.checkpoint === cp.value;
              return (
                <button
                  key={cp.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      checkpoint: active ? "" : cp.value,
                    })
                  }
                  className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-left transition-all active:scale-[0.97] ${
                    active
                      ? "bg-[#1B2F42] text-white border-[#1B2F42]"
                      : "bg-[#F6F3EC] text-[#1B2F42] border-[#E2DCD0] hover:border-[#1B2F42]"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <MapPin
                      className={`w-3.5 h-3.5 shrink-0 ${
                        active ? "text-[#D99326]" : "text-[#B84722]"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{cp.label}</span>
                  </div>
                  <p
                    className={`text-[11px] tabular-nums mt-0.5 ${
                      active ? "text-[#E2DCD0]" : "text-[#4A5B6C]"
                    }`}
                  >
                    {stat && stat.total > 0
                      ? formatRupiahCompact(stat.total)
                      : "Rp 0"}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
          {/* Search Input */}
          <div className="sm:col-span-2 lg:col-span-4 relative">
            <label htmlFor="filter-search" className="sr-only">
              Cari catatan pengeluaran
            </label>
            <Search
              className="pointer-events-none w-4 h-4 text-[#4A5B6C] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="filter-search"
              type="search"
              value={filters.search}
              onChange={(e) =>
                onFiltersChange({ ...filters, search: e.target.value })
              }
              placeholder="Cari catatan, contoh: Pertamax, tol..."
              className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[#F6F3EC] border border-[#E2DCD0] text-sm text-[#1B2F42] placeholder:text-[#6B7A8A] focus:bg-white focus:border-[#1B2F42] transition-colors"
            />
          </div>

          {/* Category Select */}
          <div className="lg:col-span-3">
            <label htmlFor="filter-category" className="sr-only">
              Filter kategori
            </label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  category: e.target.value as CategoryValue | "",
                })
              }
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#F6F3EC] border border-[#E2DCD0] text-sm font-medium text-[#1B2F42] focus:bg-white focus:border-[#1B2F42]"
            >
              <option value="">Semua Kategori</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Date From */}
          <div className="lg:col-span-2">
            <label htmlFor="filter-date-from" className="sr-only">
              Dari tanggal
            </label>
            <div className="relative">
              <input
                id="filter-date-from"
                type="date"
                aria-label="Dari tanggal"
                value={filters.dateFrom}
                onChange={(e) =>
                  onFiltersChange({ ...filters, dateFrom: e.target.value })
                }
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#F6F3EC] border border-[#E2DCD0] text-xs sm:text-sm text-[#1B2F42] focus:bg-white focus:border-[#1B2F42]"
              />
            </div>
          </div>

          {/* Date To */}
          <div className="lg:col-span-2">
            <label htmlFor="filter-date-to" className="sr-only">
              Sampai tanggal
            </label>
            <input
              id="filter-date-to"
              type="date"
              aria-label="Sampai tanggal"
              value={filters.dateTo}
              onChange={(e) =>
                onFiltersChange({ ...filters, dateTo: e.target.value })
              }
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#F6F3EC] border border-[#E2DCD0] text-xs sm:text-sm text-[#1B2F42] focus:bg-white focus:border-[#1B2F42]"
            />
          </div>

          {/* Reset button */}
          <div className="sm:col-span-2 lg:col-span-1 flex items-center">
            <button
              type="button"
              disabled={!hasActiveFilter}
              onClick={resetFilters}
              aria-label="Reset semua filter"
              title="Reset filter"
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E2DCD0] bg-white hover:bg-[#F6F3EC] text-xs font-semibold text-[#1B2F42] flex items-center justify-center gap-1.5 disabled:opacity-40 transition-colors active:scale-95"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span className="lg:hidden">Reset Filter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Expense List Content */}
      <div className="divide-y divide-[#EFEBE1]">
        {error ? (
          <div className="p-6 sm:p-8 text-center">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#FDF2EE] text-[#B84722] mb-3">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-[#1B2F42]">{error}</p>
            <p className="text-xs text-[#4A5B6C] mt-1">
              Periksa koneksi internet lalu muat ulang daftar pengeluaran.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 min-h-[44px] px-4 rounded-xl bg-[#1B2F42] text-white text-sm font-semibold hover:bg-[#27435D] transition-colors"
            >
              Muat Ulang
            </button>
          </div>
        ) : loading ? (
          <div className="p-5 space-y-3" aria-busy="true">
            <p className="text-xs font-medium text-[#4A5B6C]">
              Memuat catatan pengeluaran...
            </p>
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-16 rounded-xl bg-[#F6F3EC] animate-pulse"
              />
            ))}
          </div>
        ) : expenses.length === 0 ? (
          <div className="p-7 sm:p-10 text-center">
            {hasActiveFilter ? (
              <>
                <p className="text-base font-bold text-[#1B2F42]">
                  Tidak ada catatan yang cocok dengan filter ini
                </p>
                <p className="text-sm text-[#4A5B6C] mt-1">
                  Coba ubah kata kunci pencarian, kategori, atau checkpoint
                  rute.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 min-h-[44px] px-4 rounded-xl border border-[#1B2F42] text-[#1B2F42] hover:bg-[#1B2F42] hover:text-white text-sm font-semibold transition-colors"
                >
                  Hapus Semua Filter
                </button>
              </>
            ) : (
              <>
                <p className="text-base font-bold text-[#1B2F42]">
                  Belum ada catatan pengeluaran
                </p>
                <p className="text-sm text-[#4A5B6C] mt-1">
                  Mulai catat pengeluaran pertama saat isi BBM, bayar tol, atau
                  makan di rest area.
                </p>
                <button
                  type="button"
                  onClick={onAddNew}
                  className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#B84722] hover:bg-[#9E3B1B] text-white text-sm font-bold inline-flex items-center gap-2 transition-transform active:scale-95"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Catat Pengeluaran Pertama</span>
                </button>
              </>
            )}
          </div>
        ) : (
          expenses.map((item, idx) => {
            const catMeta = CATEGORY_MAP[item.category];
            const canModify = item.userId === activeFamilyId;
            const isConfirming = confirmDeleteId === item.id;
            const isDeleting = deletingId === item.id;

            return (
              <article
                key={item.id}
                style={{ animationDelay: `${Math.min(idx, 8) * 28}ms` }}
                className="animate-row-in px-4 sm:px-5 py-3.5 sm:py-4 hover:bg-[#FAF8F4] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Left: Category icon + details */}
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div
                      className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center text-white mt-0.5"
                      style={{ backgroundColor: catMeta.color }}
                      aria-hidden="true"
                    >
                      <CategoryIcon
                        category={item.category}
                        className="w-4 h-4"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm sm:text-base font-semibold text-[#1B2F42] leading-snug break-words">
                        {item.description}
                      </p>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4A5B6C]">
                        <span className="font-semibold text-[#1B2F42]">
                          {catMeta.label}
                        </span>

                        {item.checkpoint && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin
                              className="w-3.5 h-3.5 text-[#B84722]"
                              aria-hidden="true"
                            />
                            {CHECKPOINT_MAP[item.checkpoint]}
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar
                            className="w-3.5 h-3.5 text-[#6B7A8A]"
                            aria-hidden="true"
                          />
                          {formatDateTimeID(item.date)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Amount + Edit/Delete */}
                  <div className="shrink-0 flex flex-col items-end gap-2">
                    <p className="text-sm sm:text-base font-extrabold tabular-nums text-[#1B2F42]">
                      {formatRupiah(item.amount)}
                    </p>

                    {canModify && !isConfirming && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          aria-label={`Edit pengeluaran ${item.description}`}
                          className="min-w-[40px] min-h-[40px] rounded-lg text-[#4A5B6C] hover:text-[#1B2F42] hover:bg-[#EFEBE1] flex items-center justify-center transition-colors active:scale-95"
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`Hapus pengeluaran ${item.description}`}
                          className="min-w-[40px] min-h-[40px] rounded-lg text-[#4A5B6C] hover:text-[#B84722] hover:bg-[#FDF2EE] flex items-center justify-center transition-colors active:scale-95"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    {canModify && isConfirming && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleConfirmDelete(item.id)}
                          className="min-h-[38px] px-2.5 rounded-lg bg-[#B84722] hover:bg-[#9E3B1B] text-white text-xs font-bold transition-colors disabled:opacity-60"
                        >
                          {isDeleting ? "Menghapus..." : "Ya, Hapus"}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          aria-label="Batalkan hapus"
                          className="min-w-[38px] min-h-[38px] rounded-lg border border-[#E2DCD0] bg-white text-[#1B2F42] hover:bg-[#F6F3EC] flex items-center justify-center"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
