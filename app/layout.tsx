import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getCategories } from "@/lib/catalog";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter" });
// Same pairing as the original site: Source Serif 4 headlines + Inter body
const serif = Source_Serif_4({ subsets: ["latin"], weight: ["400"], style: ["normal", "italic"], variable: "--font-display-serif" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  title: "DECIBEL — Pro Audio, Hi-Fi & Install, In Stock",
  description:
    "Browse in-stock professional audio, hi-fi, home cinema, installation speakers, cables and lighting from LD Systems, Audac, Totem, JVC, NAD, Bluesound, Pioneer and more.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const categories = getCategories().map(({ slug, name }) => ({ slug, name }));
  return (
    <html lang="en" className={`${inter.variable} ${serif.variable} ${mono.variable}`}>
      <body>
        <Header categories={categories} />
        <main>{children}</main>
        <Footer categories={categories} />
      </body>
    </html>
  );
}
