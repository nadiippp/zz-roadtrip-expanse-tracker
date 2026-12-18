"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, MapPin, Plus, X } from "lucide-react";
import {
  CHECKPOINTS,
  EXPENSE_CATEGORIES,
  QUICK_AMOUNTS,
  type CategoryValue,
  type CheckpointValue,
} from "@/lib/constants";
import {
  formatNumberInput,
  parseFormattedAmount,
  toLocalDateTimeInputValue,
} from "@/lib/format";
import type { ExpenseRecord } from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";

interface ExpenseModalProps {
  isOpen: boolean;
  familyName: string;
  initialExpense: ExpenseRecord | null;
  onClose: () => void;
  onSaved: (expense: ExpenseRecord, mode: "create" | "edit") => void;
}

export function ExpenseModal({
  isOpen,
  familyName,
  initialExpense,
  onClose,
  onSaved,
}: ExpenseModalProps) {
  const isEdit = Boolean(initialExpense);
  const amountInputRef = useRef<HTMLInputElement>(null);

  const [amountText, setAmountText] = useState("");
  const [category, setCategory] = useState<CategoryValue>("BBM");
  const [description, setDescription] = useState("");
  const [dateValue, setDateValue] = useState("");
  const [checkpoint, setCheckpoint] = useState<CheckpointValue | "">("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (initialExpense) {
      setAmountText(formatNumberInput(String(initialExpense.amount)));
      setCategory(initialExpense.category);
      setDescription(initialExpense.description);
      setDateValue(toLocalDateTimeInputValue(initialExpense.date));
      setCheckpoint(initialExpense.checkpoint ?? "");
    } else {
      setAmountText("");
      setCategory("BBM");
      setDescription("");
      setDateValue(toLocalDateTimeInputValue(new Date()));
      setCheckpoint("");
    }

    const timer = window.setTimeout(() => {
      amountInputRef.current?.focus();
    }, 60);

    return () => window.clearTimeout(timer);
  }, [isOpen, initialExpense]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  function handleAddQuickAmount(delta: number) {
    const current = parseFormattedAmount(amountText);
    setAmountText(formatNumberInput(String(current + delta)));
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const amount = parseFormattedAmount(amountText);
    if (amount < 100) {
      setError("Masukkan nominal minimal Rp 100.");
      amountInputRef.current?.focus();
      return;
    }

    const cleanDesc = description.trim();
    if (cleanDesc.length < 2) {
      setError("Isi catatan pengeluaran minimal 2 karakter.");
      return;
    }

    if (!dateValue) {
      setError("Tanggal dan jam transaksi wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        amount,
        category,
        description: cleanDesc,
        date: new Date(dateValue).toISOString(),
        checkpoint: checkpoint || null,
      };

      const url = isEdit
        ? `/api/expenses/${initialExpense!.id}`
        : "/api/expenses";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan pengeluaran.");
        setSubmitting(false);
        return;
      }

      onSaved(data.expense, isEdit ? "edit" : "create");
      onClose();
    } catch {
      setError("Gagal terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1B2F42]/55 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="animate-sheet-up sm:animate-modal-in w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl border border-[#E2DCD0] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#E2DCD0] px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <h2
              id="expense-modal-title"
              className="text-lg font-bold text-[#1B2F42]"
            >
              {isEdit ? "Edit Pengeluaran" : "Catat Pengeluaran Baru"}
            </h2>
            <p className="text-xs text-[#4A5B6C] mt-0.5">
              Dicatat untuk {familyName}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup form pengeluaran"
            className="w-11 h-11 rounded-xl bg-[#F6F3EC] text-[#1B2F42] hover:bg-[#EFEBE1] flex items-center justify-center transition-colors active:scale-95"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl bg-[#FDF2EE] border border-[#E7B5A5] px-3.5 py-3 text-sm text-[#8F2D10]"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {/* Nominal Input + Quick Chips */}
          <div>
            <label
              htmlFor="expense-amount"
              className="block text-sm font-semibold text-[#1B2F42] mb-1.5"
            >
              Nominal (Rupiah)
            </label>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[#4A5B6C]"
                aria-hidden="true"
              >
                Rp
              </span>
              <input
                ref={amountInputRef}
                id="expense-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="150.000"
                value={amountText}
                onChange={(e) => {
                  setAmountText(formatNumberInput(e.target.value));
                  if (error) setError(null);
                }}
                className="w-full min-h-[52px] pl-11 pr-4 rounded-xl bg-[#F6F3EC] border border-[#D8D1C4] text-xl font-bold tabular-nums text-[#1B2F42] placeholder:text-[#8A949E] focus:bg-white focus:border-[#1B2F42] transition-colors"
                required
              />
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleAddQuickAmount(val)}
                  className="min-h-[38px] px-3 rounded-lg bg-[#F6F3EC] hover:bg-[#EFEBE1] border border-[#E2DCD0] text-xs font-semibold text-[#1B2F42] tabular-nums transition-transform active:scale-95 inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3 text-[#B84722]" aria-hidden="true" />
                  {val / 1000} rb
                </button>
              ))}
              {amountText && (
                <button
                  type="button"
                  onClick={() => setAmountText("")}
                  className="min-h-[38px] px-3 rounded-lg text-xs font-semibold text-[#4A5B6C] hover:text-[#1B2F42] hover:bg-[#F6F3EC] transition-colors"
                >
                  Hapus nominal
                </button>
              )}
            </div>
          </div>

          {/* Category Selector */}
          <fieldset>
            <legend className="text-sm font-semibold text-[#1B2F42] mb-2">
              Kategori
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {EXPENSE_CATEGORIES.map((item) => {
                const active = category === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setCategory(item.value)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 transition-all active:scale-[0.97] ${
                      active
                        ? "bg-[#1B2F42] text-white border-[#1B2F42]"
                        : "bg-white text-[#1B2F42] border-[#E2DCD0] hover:border-[#1B2F42]"
                    }`}
                  >
                    <CategoryIcon
                      category={item.value}
                      className="w-4 h-4 shrink-0"
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Description */}
          <div>
            <label
              htmlFor="expense-description"
              className="block text-sm font-semibold text-[#1B2F42] mb-1.5"
            >
              Catatan / Deskripsi
            </label>
            <input
              id="expense-description"
              type="text"
              maxLength={160}
              placeholder="Contoh: Isi Pertamax di Rest Area KM 116"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError(null);
              }}
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-white border border-[#D8D1C4] text-sm text-[#1B2F42] placeholder:text-[#7A8794] focus:border-[#1B2F42] transition-colors"
              required
            />
          </div>

          {/* Date & Time */}
          <div>
            <label
              htmlFor="expense-date"
              className="block text-sm font-semibold text-[#1B2F42] mb-1.5"
            >
              Tanggal dan Jam
            </label>
            <input
              id="expense-date"
              type="datetime-local"
              value={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-white border border-[#D8D1C4] text-sm text-[#1B2F42] focus:border-[#1B2F42] transition-colors"
              required
            />
          </div>

          {/* Checkpoint Selector */}
          <fieldset>
            <legend className="text-sm font-semibold text-[#1B2F42] mb-2 flex items-center gap-1.5">
              <MapPin
                className="w-4 h-4 text-[#B84722]"
                aria-hidden="true"
              />
              <span>Checkpoint Rute (Opsional)</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCheckpoint("")}
                aria-pressed={checkpoint === ""}
                className={`min-h-[40px] px-3 rounded-lg border text-xs font-semibold transition-all active:scale-95 ${
                  checkpoint === ""
                    ? "bg-[#1B2F42] text-white border-[#1B2F42]"
                    : "bg-white text-[#4A5B6C] border-[#E2DCD0] hover:border-[#1B2F42]"
                }`}
              >
                Tanpa lokasi
              </button>
              {CHECKPOINTS.map((cp) => {
                const active = checkpoint === cp.value;
                return (
                  <button
                    key={cp.value}
                    type="button"
                    onClick={() => setCheckpoint(cp.value)}
                    aria-pressed={active}
                    className={`min-h-[40px] px-3 rounded-lg border text-xs font-semibold transition-all active:scale-95 ${
                      active
                        ? "bg-[#B84722] text-white border-[#B84722]"
                        : "bg-white text-[#1B2F42] border-[#E2DCD0] hover:border-[#1B2F42]"
                    }`}
                  >
                    {cp.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Actions */}
          <div className="pt-2 flex flex-col-reverse sm:flex-row gap-2.5 sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="min-h-[48px] px-5 rounded-xl border border-[#D8D1C4] bg-white text-sm font-semibold text-[#1B2F42] hover:bg-[#F6F3EC] transition-colors active:scale-[0.98]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] px-6 rounded-xl bg-[#B84722] hover:bg-[#9E3B1B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60"
            >
              {submitting && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {submitting
                  ? "Menyimpan..."
                  : isEdit
                    ? "Simpan Perubahan"
                    : "Simpan Pengeluaran"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
