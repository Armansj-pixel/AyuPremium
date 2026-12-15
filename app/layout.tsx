import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AyuApps — Your Digital Life, Upgraded.",
  description: "Premium Digital Store. Discover apps, subscriptions, and digital tools to upgrade your everyday.",
  applicationName: "AyuApps",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}