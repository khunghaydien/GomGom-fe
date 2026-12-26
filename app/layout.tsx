import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { themeInitScript } from "@/lib/theme";
import { AppProviders } from "@/providers/app-providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GomGom",
  description: "Giao diện quản trị GomGom",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                Đang tải...
              </div>
            }
          >
            <AppProviders>{children}</AppProviders>
          </Suspense>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
