import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Real Estate Media Studio", description: "Local-first studio for real-estate photography and video production." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="el"><body>{children}</body></html>; }
