import type { Metadata } from "next";
import "./globals.css";
import { APP_NAME } from "@/lib/config/company";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Internal CRM for Tizy Trucking LLC",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
