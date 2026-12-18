"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, MapPin, AlertCircle } from "lucide-react";
import { CHECKPOINTS } from "@/lib/constants";
import type { FamilyUser, TrafficStatusRecord } from "@/lib/types";
import { TrafficStatusBoard } from "./TrafficStatusBoard";

interface FamilyLoginClientProps {
  initialUsers: FamilyUser[];
  initialTraffic: TrafficStatusRecord[];
  demoMode: boolean;
}

export function FamilyLoginClient({
  initialUsers,
  initialTraffic,
  demoMode,
}: FamilyLoginClientProps) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSelectFamily(userId: string) {
    if (selectedId) return;
    setSelectedId(userId);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal masuk ke profil keluarga");
        setSelectedId(null);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Koneksi terputus. Coba pilih profil sekali lagi.");
      setSelectedId(null);
    }
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F3EC] text-[#1B2F42]">
      <div className="highway-dash w-full" aria-hidden="true" />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Brand Identity & Route Header */}
        <section className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7 pb-7 border-b border-[#E2DCD0]">
          <div className="shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white border border-[#E2DCD0] p-1.5 flex items-center justify-center overflow-hidden">
            <img
              src="/logo.jpg"
              alt="Logo ZZ Roadtrip Expanse Tracker"
              width={112}
              height={112}
              fetchPriority="high"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-[clamp(1.65rem,4vw,2.35rem)] font-extrabold tracking-tight leading-tight text-[#1B2F42]">
              ZZ Roadtrip Expanse Tracker
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#4A5B6C] max-w-xl">
              Pantau arus lalu lintas rute perjalanan dan catat pengeluaran
              keluarga sepanjang Pekanbaru hingga Cibubur.
            </p>

            {/* Route Strip */}
            <div
              className="mt-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#1B2F42]"
              aria-label="Rute perjalanan Pekanbaru ke Cibubur"
            >
              <MapPin
                className="w-3.5 h-3.5 text-[#B84722] shrink-0"
                strokeWidth={2}
                aria-hidden="true"
              />
              {CHECKPOINTS.map((cp, index) => (
                <span key={cp.value} className="inline-flex items-center gap-1.5">
                  <span>{cp.label}</span>
                  {index < CHECKPOINTS.length - 1 && (
                    <span className="text-[#8A949E]" aria-hidden="true">
                      /
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Family Picker Section (No spending totals shown before login) */}
        <section className="mt-7" aria-labelledby="pilih-keluarga-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h2
                id="pilih-keluarga-heading"
                className="text-lg sm:text-xl font-bold text-[#1B2F42]"
              >
                Pilih Profil Keluarga
              </h2>
              <p className="text-sm text-[#4A5B6C] mt-0.5">
                Pilih profil untuk membuka catatan dan grafik pengeluaran
                keluargamu.
              </p>
            </div>
            {demoMode && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-[#EFEBE1] text-[#4A5B6C] border border-[#E2DCD0]">
                Mode Preview Lokal
              </span>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2.5 rounded-xl bg-[#FDF2EE] border border-[#E7B5A5] px-4 py-3 text-sm text-[#8F2D10]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {initialUsers.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E2DCD0] p-6 text-center">
              <p className="font-semibold text-[#1B2F42]">
                Profil keluarga belum tersedia di database
              </p>
              <p className="text-sm text-[#4A5B6C] mt-1">
                Jalankan perintah{" "}
                <code className="px-1.5 py-0.5 rounded bg-[#EFEBE1] text-[#1B2F42]">
                  npm run db:seed
                </code>{" "}
                untuk membuat 5 akun keluarga.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {initialUsers.map((family, idx) => {
                const isLoading = selectedId === family.id;
                const isDisabled = selectedId !== null && !isLoading;

                return (
                  <button
                    key={family.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSelectFamily(family.id)}
                    style={{ animationDelay: `${idx * 45}ms` }}
                    className={`animate-row-in group relative text-left w-full min-h-[80px] rounded-2xl bg-white border border-[#E2DCD0] p-4 flex items-center gap-3.5 transition-all duration-150 hover:border-[#1B2F42] hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 ${
                      isLoading ? "border-[#B84722] ring-2 ring-[#B84722]/20" : ""
                    }`}
                  >
                    <div
                      className="w-12 h-12 rounded-xl shrink-0 flex items-center justify-center text-white font-bold text-base tracking-wide transition-transform duration-150 group-hover:scale-105"
                      style={{ backgroundColor: family.accentColor }}
                      aria-hidden="true"
                    >
                      {family.initials}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-base text-[#1B2F42] truncate">
                        {family.name}
                      </p>
                      <p className="text-xs text-[#4A5B6C] mt-0.5">
                        {isLoading ? "Membuka dashboard..." : "Ketuk untuk masuk"}
                      </p>
                    </div>

                    <div className="shrink-0 w-9 h-9 rounded-lg bg-[#F6F3EC] group-hover:bg-[#1B2F42] group-hover:text-white text-[#1B2F42] flex items-center justify-center transition-colors duration-150">
                      {isLoading ? (
                        <Loader2
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Roadtrip Traffic Status Board */}
        <TrafficStatusBoard
          initialStatuses={initialTraffic}
          families={initialUsers}
        />
      </main>

      <footer className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-5 border-t border-[#E2DCD0] text-xs text-[#4A5B6C] flex flex-wrap items-center justify-between gap-2">
        <span>ZZ Roadtrip Expanse Tracker</span>
        <div className="flex items-center gap-4">
          <span>Rute Pekanbaru ke Cibubur</span>
          <a
            href="/admin"
            className="font-semibold text-[#1B2F42] hover:text-[#B84722] underline underline-offset-2"
          >
            Mode Admin
          </a>
        </div>
      </footer>
    </div>
  );
}
