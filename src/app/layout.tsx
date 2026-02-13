import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lo-Fi Studio | Chill & Focus",
  description: "집중과 휴식을 위한 Lo-Fi 음악 플레이어. 비 오는 창가, 카페, 밤하늘 등 분위기 있는 배경과 함께 음악을 즐기세요.",
  keywords: ["lo-fi", "music", "chill", "study", "focus", "ambient", "relaxing"],
  openGraph: {
    title: "Lo-Fi Studio | Chill & Focus",
    description: "집중과 휴식을 위한 Lo-Fi 음악 플레이어",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Lo-Fi Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lo-Fi Studio | Chill & Focus",
    description: "집중과 휴식을 위한 Lo-Fi 음악 플레이어",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
