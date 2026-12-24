import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "First Breakfast | Start Full. Learn More.",
    template: "%s · First Breakfast",
  },
  description:
    "First Breakfast is a community driven student nutrition initiative helping students in India begin their school day with breakfast.",
};

export const viewport: Viewport = {
  themeColor: "#0A4D5C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={inter.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
