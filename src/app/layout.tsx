import type { Metadata } from "next";
import { Barlow, Bebas_Neue } from "next/font/google";
import { site } from "@/content/game";
import "./globals.css";

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
  display: "swap",
});

const barlow = Barlow({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-barlow",
  display: "swap",
});

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  other: {
    "claude:search": site.description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={site.lang} className={`${bebas.variable} ${barlow.variable} h-full`}>
      <body className="min-h-full bg-stage font-body leading-normal text-ink">{children}</body>
    </html>
  );
}
