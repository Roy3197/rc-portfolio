import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif, Shippori_Mincho } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/site";
import SmoothScroll from "@/components/SmoothScroll";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Instrument_Serif({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const jp = Shippori_Mincho({
  variable: "--font-jp",
  subsets: ["latin"],
  weight: ["500", "700"],
  preload: false,
});

export const metadata: Metadata = {
  title: `${profile.name} — ${profile.role}`,
  description: profile.intro,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} ${jp.variable} antialiased`}
    >
      <body className="grain min-h-full">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
