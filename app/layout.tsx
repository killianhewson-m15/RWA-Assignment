// app/layout.tsx
import "./globals.css";
import Link from "next/link";

//==============
import type { Metadata } from "next";
import {
  ClerkProvider,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Laptop Management",
  description: "A product management system for laptops.",
};

//======
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <ClerkProvider>
          <main className="content">{children}</main>

          <nav className="bottomNav" aria-label="Main navigation">
            <Link href="/">
              <span aria-hidden="true">⌂</span>
              Home
            </Link>

            <Link href="/products">
              <span aria-hidden="true">▤</span>
              Products
            </Link>

            <SignInButton />
            <SignUpButton />
          </nav>
        </ClerkProvider>
      </body>
    </html>
  );
}
