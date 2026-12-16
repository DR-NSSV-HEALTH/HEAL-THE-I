import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HEAL THE D I — doctor portal",
  description: "Doctor portal and API for the HEAL THE D I diabetes monitoring app.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
