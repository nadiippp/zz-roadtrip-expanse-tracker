"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";

export function AdminLoginClient() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("Masukkan username dan password admin.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login admin gagal.");
        setSubmitting(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server. Coba lagi.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F3EC] text-[#1B2F42]">
      <div className="highway-dash w-full" aria-hidden="true" />

      <main className="flex-1 w-full max-w-md mx-auto px-4 py-10 flex flex-col justify-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A5B6C] hover:text-[#1B2F42] mb-6 w-fit min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Halaman Utama</span>
        </Link>

        <section className="bg-white rounded-2xl border border-[#E2DCD0] p-6 sm:p-7">
          <div className="flex items-center gap-3.5 pb-5 border-b border-[#EFEBE1]">
            <img
              src="/logo.jpg"
              alt="Logo ZZ Roadtrip Expanse Tracker"
              width={48}
              height={48}
              fetchPriority="high"
              className="w-12 h-12 rounded-xl border border-[#E2DCD0] object-contain bg-white shrink-0"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck
                  className="w-4 h-4 text-[#B84722]"
                  aria-hidden="true"
                />
                <h1 className="text-lg sm:text-xl font-extrabold text-[#1B2F42]">
                  Mode Admin
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5B6C] mt-0.5">
                Kelola profil keluarga, pengeluaran, dan arus lalu lintas
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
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

            <div>
              <label
                htmlFor="admin-username"
                className="block text-sm font-semibold text-[#1B2F42] mb-1.5"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Masukkan username admin"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F3EC] border border-[#D8D1C4] text-sm text-[#1B2F42] placeholder:text-[#7A8794] focus:bg-white focus:border-[#1B2F42]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-[#1B2F42] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Masukkan password admin"
                  className="w-full min-h-[46px] pl-3.5 pr-12 rounded-xl bg-[#F6F3EC] border border-[#D8D1C4] text-sm text-[#1B2F42] placeholder:text-[#7A8794] focus:bg-white focus:border-[#1B2F42]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg text-[#4A5B6C] hover:text-[#1B2F42] flex items-center justify-center"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] rounded-xl bg-[#1B2F42] hover:bg-[#27435D] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60"
            >
              {submitting && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>{submitting ? "Memeriksa..." : "Masuk Panel Admin"}</span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
