import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  metadataBase: new URL("https://mobile-web-scanner.vercel.app"),
  title: "Web Scanner | Professional Browser-Native Barcode Tool",
  description: "High-performance, private, and universal barcode scanning directly in your browser. Supports 13+ industrial and matrix formats.",
  keywords: ["barcode scanner", "qr code scanner", "web scanner", "browser scanner", "quagga2", "zxing", "barcode detector api"],
  authors: [{ name: "Mohan Kumar Indala" }],
  openGraph: {
    title: "Web Scanner | Professional Browser-Native Barcode Tool",
    description: "High-performance, private, and universal barcode scanning directly in your browser. Supports 13+ formats.",
    url: "https://mobile-web-scanner.vercel.app",
    siteName: "Web Scanner",
    images: [
      {
        url: "/og-image.png", // We can generate this later or provide a path
        width: 1200,
        height: 630,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Web Scanner | Professional Browser-Native Barcode Tool",
    description: "High-performance, private, and universal barcode scanning directly in your browser.",
    images: ["/og-image.png"],
    creator: "@indala",
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  alternates: {
    canonical: "https://mobile-web-scanner.vercel.app",
  },
  verification: {
    google: "OZzlfWHDhjXtcnFQwfJ2qoW5vDnf3jPZ7Uw8HGTowOk",
    yandex: "yandex-verification-placeholder",
    me: "mohan-kumar-indala",
  },
};

import { Toaster } from "sonner";
import Navbar from "@/components/Navbar";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground bg-mesh">
        <Navbar />
        <main className="flex-1 flex flex-col">
          {children}
        </main>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
