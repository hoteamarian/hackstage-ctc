import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { DemoBand } from "@/components/demo-band";

// Instrument Sans: free stand-in for NIBIRU's licensed Helvetica Now Display (docs/DESIGN.md §4).
const instrumentSans = Instrument_Sans({ variable: "--font-sans", subsets: ["latin", "latin-ext"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-mono", subsets: ["latin", "latin-ext"], display: "swap" });

export const metadata: Metadata = {
  title: "NIBIRU · Hackstage",
  description: "Harta festivalului NIBIRU, quest-urile și Fan Pass-ul.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

/** No site header or footer: the organizer's pages and the fan's app each bring their own navigation and <main>. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ro" className={`${instrumentSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers>
          <DemoBand />
          <div className="flex flex-1 flex-col">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
