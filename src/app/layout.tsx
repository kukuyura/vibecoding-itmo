import type { Metadata } from "next";
import { Literata, Manrope } from "next/font/google";
import "./globals.css";

const literata = Literata({
  subsets: ["latin", "cyrillic"],
  variable: "--font-literata",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Рядом — кружки по дороге после работы",
  description:
    "Укажите точку и бюджет — подберём варианты с ценой по данным организатора",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={`${literata.variable} ${manrope.variable}`}>
        {children}
      </body>
    </html>
  );
}
