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
          className="fixed top-6 right-6 sm:top-10 sm:right-10 z-[100] p-3 rounded-full bg-[#84CC16] text-black hover:bg-[#a3e635] shadow-[0_0_15px_rgba(132,204,22,0.4)] transition-all flex items-center justify-center"
          title="À propos de ChapEvent"
        >
          <Info className="h-5 w-5" />
        </Link>
      </body>
    </html>
  );
}
