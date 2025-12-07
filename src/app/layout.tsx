import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Key Guardian - Bitcoin Cold Storage Simulator",
  description: "Interactive simulator for learning Bitcoin self-custody workflows",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

