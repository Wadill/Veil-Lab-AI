import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VeilLab AI | Private Strategies, Verifiable Results",
  description: "A privacy-first AI strategy research workspace exploring Midnight Compact circuits, zero-knowledge proofs and selective disclosure.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
