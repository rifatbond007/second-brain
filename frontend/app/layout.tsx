import type { Metadata } from "next";
import { Barlow, Barlow_Semi_Condensed } from "next/font/google";
import { Nav } from "@/components/nav";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const semi = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-barlow-semi",
});

export const metadata: Metadata = {
  title: { default: "CareerPilot AI", template: "%s | CareerPilot AI" },
  description: "Analyse your CV, match it with jobs and plan the skills to learn next.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${semi.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        <Nav />
        <main className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6">{children}</main>
      </body>
    </html>
  );
}
