import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Google_Sans_Code, Google_Sans_Flex } from "next/font/google";
import { MusicToggle } from "@/components/music-toggle";
import { site } from "@/lib/site";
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

const description =
  "Year 2 Computer Science student at NUS. I build iOS apps, web products and games, and ship them.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  alternates: { canonical: "/" },
  title: "Li Junyu (Jimmy)",
  description,
  openGraph: {
    title: "Li Junyu (Jimmy)",
    description,
    url: "/",
    siteName: "Li Junyu",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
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
        <Analytics />
      </body>
    </html>
  );
}
