import type { Metadata } from "next";
import { Barlow_Condensed, Caveat, Inter } from "next/font/google";
import type { CSSProperties } from "react";
import { gymConfig } from "@/config/gym";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  variable: "--font-barlow-condensed",
  weight: ["600", "700", "800"],
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: gymConfig.seo.title,
  description: gymConfig.seo.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeVars = {
    "--gym-accent": gymConfig.colors.accent,
    "--gym-accent-foreground": gymConfig.colors.accentForeground,
    "--gym-bg": gymConfig.colors.background,
    "--gym-surface": gymConfig.colors.surface,
    "--gym-surface-elevated": gymConfig.colors.surfaceElevated,
    "--gym-border": gymConfig.colors.border,
    "--gym-fg": gymConfig.colors.foreground,
    "--gym-muted": gymConfig.colors.muted,
  } as CSSProperties;

  return (
    <html
      lang="en"
      style={themeVars}
      className={`${inter.variable} ${barlowCondensed.variable} ${caveat.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
