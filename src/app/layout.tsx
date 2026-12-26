import type { Metadata } from "next";
import "./globals.css";
import { getAppUrl } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(getAppUrl()),
  title: {
    default: "BitElevate Verify | Digital Credential Verification",
    template: "%s | BitElevate Verify",
  },
  description:
    "Independent full-stack prototype demonstrating instant, tamper-evident digital credential verification and certificate administration for BitElevate.",
  openGraph: {
    type: "website",
    siteName: "BitElevate Verify",
    title: "BitElevate Verify | Digital Credential Verification",
    description:
      "Verify issued BitElevate demo credentials instantly using Certificate IDs, QR codes, and SHA-256 integrity checks.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
