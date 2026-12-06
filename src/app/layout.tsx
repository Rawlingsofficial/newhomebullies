import type { Metadata, Viewport } from "next";
import { Google_Sans, Google_Sans_Code, Google_Sans_Flex } from "next/font/google";
import "./globals.css";

const sans = Google_Sans({
  variable: "--font-google-sans",
  adjustFontFallback: false,
  subsets: ["latin"],
});

const display = Google_Sans_Flex({
  variable: "--font-google-sans-flex",
  adjustFontFallback: false,
  axes: ["wdth"],
  subsets: ["latin"],
});

const mono = Google_Sans_Code({
  variable: "--font-google-sans-code",
  adjustFontFallback: false,
  subsets: ["latin"],
});

// Netlify sets URL to the site's main address at build time.
const SITE_URL = process.env.URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "New Home Bully | American Bully Puppies",
    template: "%s | New Home Bully",
  },
  description:
    "American Bully puppies raised in our home and ready for yours. See available puppies, meet the parents and get in touch.",
  openGraph: {
    title: "New Home Bully",
    description: "American Bully puppies raised in our home and ready for yours.",
    images: ["/images/ghost-poster.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0e0c0a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
