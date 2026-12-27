import type { Metadata } from "next";
import "./globals.css";
import {I18nProvider} from '../components/I18n';

export const metadata: Metadata = {
  title: "Family Finance",
  description: "Manage household assets, cash flow and plans.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-US">
      <body className="antialiased"><I18nProvider>{children}</I18nProvider></body>
    </html>
  );
}
