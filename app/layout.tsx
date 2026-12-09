import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Monitoring SPKRT | Kapuas Hulu", description: "Dashboard monitoring SPKRT Kabupaten Kapuas Hulu" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return (
  <html lang="id">
    <head>
      <link rel="icon" type="image/png" href="/logo.png" />
    </head>
    <body>{children}</body>
  </html>
); }
