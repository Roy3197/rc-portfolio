import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Geist, Geist_Mono, Instrument_Serif, Shippori_Mincho } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/site";
import SmoothScroll from "@/components/SmoothScroll";
import TimeOfDay from "@/components/TimeOfDay";
import Atmosphere from "@/components/Atmosphere";
import Cursor from "@/components/Cursor";
import InkIntro from "@/components/InkIntro";
import RippleDefs from "@/components/RippleDefs";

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

const title = `${profile.name} — ${profile.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title,
  description: profile.intro,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.name,
    title,
    description: profile.intro,
  },
  twitter: { card: "summary_large_image", title, description: profile.intro },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} ${jp.variable} antialiased`}
    >
      <body className="grain min-h-full">
        <div aria-hidden className="sky-backdrop" />
        <SmoothScroll />
        <TimeOfDay />
        <Atmosphere />
        <Cursor />
        <RippleDefs />
        <InkIntro />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
