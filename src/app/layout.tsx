import type { Metadata } from "next";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import LocalSeoSchema from "@/components/LocalSeoSchema";
import MobileStickyCta from "@/components/MobileStickyCta";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Tampa Mobile Welding LLC | Structural Steel, Fabrication & Plasma Cutting",
  description:
    "Mobile welding and custom metal fabrication in Tampa Bay, FL. Structural steel, gates, railings, plasma cutting up to 1 inch, and same-day emergency repairs. Call (813) 755-7411.",
  keywords: [
    "Tampa Mobile Welding",
    "Mobile Welder Tampa FL",
    "Structural Steel Welding Tampa",
    "Custom Metal Fabrication Tampa Bay",
    "Plasma Cutting Tampa",
    "Emergency Welding Service Tampa",
  ],
  icons: {
    icon: "/tmw/images/tmw-logo.jpg",
    apple: "/tmw/images/tmw-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${anton.variable} ${inter.variable} ${jetbrainsMono.variable} font-sans antialiased selection:bg-acid selection:text-carbon`}
      >
        <LocalSeoSchema />
        {children}
        <MobileStickyCta />
      </body>
    </html>
  );
}
