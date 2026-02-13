import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Header } from "@/components/ui/Header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EnergyAudit - Energy Audit Management for Auditors & Contractors",
  description:
    "Streamline your energy audit workflow. Track jobs from lead to close, generate professional reports, and grow your energy services business.",
  keywords: [
    "energy audit",
    "energy auditor",
    "energy efficiency",
    "retrofit",
    "HVAC audit",
    "lighting audit",
    "energy management",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1 flex flex-col">{children}</main>
          </div>
        </body>
      </html>
    </ClerkProvider>
  );
}
