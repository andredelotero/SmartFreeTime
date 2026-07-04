import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { AppProvider } from "@/components/providers/app-provider";
import { SyncStatus } from "@/components/layout/sync-status";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_TAGLINE,
  applicationName: APP_NAME,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_NAME,
  },
};

export const viewport: Viewport = {
  themeColor: "#3b7dd8",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${dmSans.variable} h-full antialiased`}>
      <body className="bg-background min-h-full font-sans">
        <AppProvider>
          <SyncStatus />
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
