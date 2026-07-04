import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import Link from "next/link";
import { Info } from "lucide-react";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "ChapEvent | Billetterie Flash",
  description: "Billetterie flash et cagnottes événementielles à Abidjan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${inter.variable} ${outfit.variable}`}>
      <body className="bg-background text-white min-h-screen selection:bg-primary/30 overflow-x-hidden">
        {children}
        <Link 
          href="/about" 
          className="fixed bottom-6 left-6 z-50 p-3 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all backdrop-blur-md shadow-lg"
          title="À propos de ChapEvent"
        >
          <Info className="h-5 w-5" />
        </Link>
      </body>
    </html>
  );
}
