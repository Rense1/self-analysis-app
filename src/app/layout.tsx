import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "自己分析プロフィールシート",
  description: "過去の経験からモチベーショングラフ・強み弱み・志望を整理してプロフィールシートを作成します。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
