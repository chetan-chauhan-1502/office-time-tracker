import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import ClickFx from "@/components/ClickFx";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Office Time Tracker",
  description: "Track your office hours, breaks and daily goal.",
  icons: { icon: "/chetanchauhan.jpg" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body>
        {children}
        <ClickFx />
        <Analytics />
        <footer className="foot">
          Developed by <b>Chetan Chauhan</b>
        </footer>
      </body>
    </html>
  );
}
