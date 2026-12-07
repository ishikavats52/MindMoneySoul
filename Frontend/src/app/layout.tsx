import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MindMoneySoul — Psychology & Counselling Services Platform",
  description:
    "A calm, private, and trustworthy sanctuary connecting you with verified clinical psychologists and empathetic counsellors across India.",
  keywords: [
    "mental health",
    "psychologist India",
    "clinical psychology",
    "counselling",
    "therapy",
    "online counselling",
    "doorstep counselling",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-warm-ivory text-ink font-sans flex flex-col selection:bg-pale-sage selection:text-deep-forest">
        {children}
      </body>
    </html>
  );
}
