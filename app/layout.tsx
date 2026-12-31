import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { SIDEBAR_PREHYDRATION_SCRIPT } from "@/lib/sidebar";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";
import {
  DEFAULT_BRAND_THEME,
  THEME_PREHYDRATION_SCRIPT,
} from "@/lib/theme";
import "katex/dist/katex.min.css";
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
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s · educator" },
  description: SITE_DESCRIPTION,
  icons: {
    icon: "/brand/educator_icon.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-brand={DEFAULT_BRAND_THEME}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: THEME_PREHYDRATION_SCRIPT + SIDEBAR_PREHYDRATION_SCRIPT,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
          <LearningModeProvider>{children}</LearningModeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
