import type { Metadata } from "next";
import { Calistoga, Inter } from "next/font/google";
import "./globals.css";
import { AuthContextProvider } from "./context/AuthContext";

const calistogaFont = Calistoga({
  weight: "400",
  variable: "--font-calistoga",
  subsets: ["latin"],
});

const interFont = Inter({
  weight: "400",
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Futsal Arena",
  description:
    "Booking lapangan futsal di Mataram. Bawa timmu, pilih jadwal, dan mulai permainan di Futsal Arena.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${calistogaFont.variable} ${interFont.variable} h-full antialiased`}
    >
      <AuthContextProvider>
        <body className="bg-(--color-black-sec)">{children}</body>
      </AuthContextProvider>
    </html>
  );
}
