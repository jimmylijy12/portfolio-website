import type { Metadata } from "next";
import { Google_Sans_Code, Google_Sans_Flex } from "next/font/google";
import { MusicToggle } from "@/components/music-toggle";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

const googleSansFlex = Google_Sans_Flex({
  variable: "--font-sans-google",
  subsets: ["latin"],
  weight: "variable",
});

const googleSansCode = Google_Sans_Code({
  variable: "--font-mono-google",
  subsets: ["latin"],
  weight: "variable",
});

export const metadata: Metadata = {
  title: "Li Junyu (Jimmy)",
  description:
    "Year 2 Computer Science student at NUS. Builder of games, mobile apps, and web platforms.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${googleSansFlex.variable} ${googleSansCode.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
        <MusicToggle />
      </body>
    </html>
  );
}
