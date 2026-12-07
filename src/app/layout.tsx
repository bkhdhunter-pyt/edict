import type { Metadata, Viewport } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import "./globals.css";

const baloo = Baloo_2({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-heading",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "eDict — Đảo Từ Vựng Ánh Sao | Học & Tra Từ Tiếng Anh Cấp 2",
  description:
    "Ứng dụng tra từ điển tiếng Anh AI, luyện phát âm, 3D Flashcard, Mini-game và chinh phục 100 Level trên Bản Đồ Đảo Từ Vựng Ánh Sao dành cho học sinh THCS.",
};

/** Giữ đúng giao diện sáng của app: không cho trình duyệt tự "ép tối" trang */
export const viewport: Viewport = {
  colorScheme: "only light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body
        className={`${baloo.variable} ${nunito.variable} min-h-screen antialiased selection:bg-amber-300 selection:text-slate-900`}
      >
        {children}
      </body>
    </html>
  );
}
