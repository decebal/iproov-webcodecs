import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "iProov Camera Capture",
  description: "WebCodecs-based camera capture with precise frame control",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
