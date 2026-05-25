import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Rubik } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kesha Exclusive Content",
  description: "An origami reveal for exclusive tour content.",
  icons: {
    icon: "/assets/kesha-crane.PNG",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1a0a14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${rubik.variable}`}>
      <body>{children}</body>
    </html>
  );
}
