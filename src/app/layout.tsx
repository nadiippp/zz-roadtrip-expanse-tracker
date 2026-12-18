import type { Metadata, Viewport } from "next";
import { DM_Sans, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ZZ Roadtrip Expanse Tracker | Pekanbaru ke Cibubur",
  description:
    "Pencatat pengeluaran road trip bersama 5 keluarga rute Pekanbaru ke Cibubur dengan grafik interaktif dan pencatatan cepat.",
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1B2F42",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${dmSans.variable}`}
    >
      <body className="min-h-dvh antialiased selection:bg-[#D99326]/30 selection:text-[#1B2F42]">
        {children}
      </body>
    </html>
  );
}
