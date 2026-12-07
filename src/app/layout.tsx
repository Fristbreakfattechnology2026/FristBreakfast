import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "First Breakfast — Start Full. Learn More.",
    template: "%s · First Breakfast",
  },
  description:
    "First Breakfast is a community-powered student nutrition initiative helping students in India begin their school day with breakfast.",
};

export const viewport: Viewport = {
  themeColor: "#0A4D5C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={jakarta.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
