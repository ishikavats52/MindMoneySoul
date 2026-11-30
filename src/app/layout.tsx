import type { Metadata } from "next";
import { DM_Serif_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const dmSerif = DM_Serif_Display({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-dm-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MindMoneySoul — Premium Psychology & Counselling Services Platform",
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
      className={`${dmSerif.variable} ${plusJakarta.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-warm-ivory text-ink font-sans flex flex-col selection:bg-pale-sage selection:text-deep-forest">
        {children}
      </body>
    </html>
  );
}
