import type { Metadata } from "next";
import { JetBrains_Mono, Manrope } from "next/font/google";
import { Suspense } from "react";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";
import { Providers } from "./providers";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "PingBoard",
  description: "Мониторинг доступности сайтов",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Атрибут data-theme ставит скрипт до гидрации, поэтому предупреждение не нужно.
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${manrope.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        {/* Выполняется до первой отрисовки, чтобы тема не мигала. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Suspense
          fallback={<p className="m-auto text-sm text-muted">Загрузка…</p>}
        >
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
