"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  Clock,
  ExternalLink,
  Loader2,
  Navigation,
  PencilLine,
  X,
} from "lucide-react";
import {
  TRAFFIC_CONDITIONS,
  type TrafficConditionValue,
} from "@/lib/constants";
import { formatDateTimeID } from "@/lib/format";
import type { FamilyUser, TrafficStatusRecord } from "@/lib/types";

interface TrafficStatusBoardProps {
  initialStatuses: TrafficStatusRecord[];
  families: FamilyUser[];
}

export function TrafficStatusBoard({
  initialStatuses,
  families,
}: TrafficStatusBoardProps) {
  const [statuses, setStatuses] =
    useState<TrafficStatusRecord[]>(initialStatuses);
  const [editing, setEditing] = useState<TrafficStatusRecord | null>(null);
  const [condition, setCondition] = useState<TrafficConditionValue>("LANCAR");
  const [note, setNote] = useState("");
  const [reportedBy, setReportedBy] = useState(
    families[0]?.name ?? "Ridho Family"
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!editing) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        setEditing(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editing, submitting]);

  function openUpdateModal(item: TrafficStatusRecord) {
    setEditing(item);
    setCondition(item.condition);
    setNote(item.note);
    setReportedBy(item.reportedBy || families[0]?.name || "Ridho Family");
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);

    const cleanNote = note.trim();
    if (cleanNote.length < 3) {
      setError("Isi keterangan arus lalu lintas minimal 3 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/traffic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          condition,
          note: cleanNote,
          reportedBy,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memperbarui status lalu lintas.");
        setSubmitting(false);
        return;
      }

      const updated = data.status as TrafficStatusRecord;
      setStatuses((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setEditing(null);
      setToast(`Status ${updated.segment} diperbarui`);
      window.setTimeout(() => {
        setToast((prev) =>
          prev === `Status ${updated.segment} diperbarui` ? null : prev
        );
      }, 3200);
    } catch {
      setError("Koneksi terputus. Coba simpan sekali lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  const lancarCount = statuses.filter((s) => s.condition === "LANCAR").length;
  const padatCount = statuses.filter(
    (s) => s.condition === "PADAT" || s.condition === "MACET"
  ).length;

  return (
    <section
      aria-labelledby="arus-lalu-lintas-heading"
      className="mt-8 bg-white rounded-2xl border border-[#E2DCD0] overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-[#EFEBE1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Navigation
              className="w-4 h-4 text-[#B84722] shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            <h2
              id="arus-lalu-lintas-heading"
              className="text-base sm:text-lg font-bold text-[#1B2F42]"
            >
              Status Arus Lalu Lintas Rute
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#4A5B6C] mt-0.5">
            Laporan kondisi jalan dari rombongan Pekanbaru ke Cibubur. Perbarui
            langsung atau cek peta Google Maps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-lg bg-[#E6F4F1] text-[#175B51] tabular-nums">
            {lancarCount} Ruas Lancar
          </span>
          {padatCount > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-[#FCECE6] text-[#8F3416] tabular-nums">
              {padatCount} Padat/Macet
            </span>
          )}
        </div>
      </div>

      {/* Segment List */}
      <div className="divide-y divide-[#EFEBE1]">
        {statuses.map((item) => {
          const condMeta =
            TRAFFIC_CONDITIONS.find((c) => c.value === item.condition) ??
            TRAFFIC_CONDITIONS[0];

          return (
            <article
              key={item.id}
              className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-[#FAF8F4] transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-[#1B2F42]">
                    {item.segment}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold ${condMeta.bgClass} ${condMeta.textClass}`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: condMeta.dotColor }}
                      aria-hidden="true"
                    />
                    {condMeta.label}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#4A5B6C] mt-1 leading-relaxed">
                  {item.note}
                </p>

                <p className="text-[11px] sm:text-xs text-[#607080] mt-1.5 inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    {formatDateTimeID(item.updatedAt)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Info dari {item.reportedBy}</span>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={item.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3 rounded-xl border border-[#E2DCD0] bg-white hover:border-[#1B2F42] text-xs font-semibold text-[#1B2F42] inline-flex items-center gap-1.5 transition-colors active:scale-[0.97]"
                >
                  <span>Cek Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => openUpdateModal(item)}
                  className="min-h-[44px] px-3 rounded-xl bg-[#F6F3EC] hover:bg-[#1B2F42] hover:text-white border border-[#E2DCD0] hover:border-[#1B2F42] text-xs font-semibold text-[#1B2F42] inline-flex items-center gap-1.5 transition-colors active:scale-[0.97]"
                >
                  <PencilLine className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Update</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Update Traffic Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1B2F42]/55 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="traffic-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !submitting) setEditing(null);
          }}
        >
          <div className="animate-sheet-up sm:animate-modal-in w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#E2DCD0] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2DCD0] flex items-center justify-between gap-3">
              <div>
                <h3
                  id="traffic-modal-title"
                  className="text-base sm:text-lg font-bold text-[#1B2F42]"
                >
                  Update Arus Lalu Lintas
                </h3>
                <p className="text-xs text-[#4A5B6C] mt-0.5">
                  {editing.segment}
                </p>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={() => setEditing(null)}
                aria-label="Tutup form update lalu lintas"
                className="w-11 h-11 rounded-xl bg-[#F6F3EC] text-[#1B2F42] hover:bg-[#EFEBE1] flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-[#FDF2EE] border border-[#E7B5A5] px-3.5 py-2.5 text-sm text-[#8F2D10]"
                >
                  <AlertCircle
                    className="w-4 h-4 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              )}

              <fieldset>
                <legend className="text-sm font-semibold text-[#1B2F42] mb-2">
                  Kondisi Jalan
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {TRAFFIC_CONDITIONS.map((item) => {
                    const active = condition === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCondition(item.value)}
                        className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-all active:scale-[0.97] ${
                          active
                            ? "bg-[#1B2F42] text-white border-[#1B2F42]"
                            : "bg-white text-[#1B2F42] border-[#E2DCD0] hover:border-[#1B2F42]"
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.dotColor }}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="traffic-reporter"
                  className="block text-sm font-semibold text-[#1B2F42] mb-1.5"
                >
                  Dilaporkan oleh
                </label>
                <select
                  id="traffic-reporter"
                  value={reportedBy}
                  onChange={(e) => setReportedBy(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-white border border-[#D8D1C4] text-sm font-medium text-[#1B2F42] focus:border-[#1B2F42]"
                >
                  {families.map((fam) => (
                    <option key={fam.id} value={fam.name}>
                      {fam.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="traffic-note"
                  className="block text-sm font-semibold text-[#1B2F42] mb-1.5"
                >
                  Catatan Kondisi Jalan
                </label>
                <textarea
                  id="traffic-note"
                  rows={3}
                  maxLength={140}
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Contoh: Antrean 15 menit menjelang gerbang tol atau dermaga."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8D1C4] text-sm text-[#1B2F42] placeholder:text-[#7A8794] focus:border-[#1B2F42]"
                  required
                />
              </div>

              <div className="pt-1 flex flex-col-reverse sm:flex-row gap-2.5 sm:justify-end">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setEditing(null)}
                  className="min-h-[46px] px-4 rounded-xl border border-[#D8D1C4] bg-white text-sm font-semibold text-[#1B2F42] hover:bg-[#F6F3EC]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[46px] px-5 rounded-xl bg-[#B84722] hover:bg-[#9E3B1B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60"
                >
                  {submitting && (
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  <span>{submitting ? "Menyimpan..." : "Simpan Status"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Toast */}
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
    </section>
  );
}
