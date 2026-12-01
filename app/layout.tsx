import "./globals.css";

import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import Navigation from "./components/Navigation";

export const metadata: Metadata = {
  title: "Laptop Management",
  description: "A product management system for laptops.",
};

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

        <Navigation />
      </ClerkProvider>
      </body>
      </html>
  );
}