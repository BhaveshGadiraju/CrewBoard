import type { Metadata, Viewport } from "next";
import { Caprasimo, Figtree } from "next/font/google";
import type { ReactNode } from "react";
import { EveryClick } from "@/components/motion/every-click";
import "./globals.css";

const display = Caprasimo({ weight: "400", subsets: ["latin"], variable: "--font-caprasimo" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

// Runs before the first paint, so nobody sees the wrong lights flash on.
const lights = `try{var t=localStorage.getItem("crewboard-theme")}catch(e){}document.documentElement.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"`;

const description = "Find people on campus to build, design and volunteer with.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: { default: "Crewboard: Find a project that needs you", template: "%s | Crewboard" },
  description,
  openGraph: { siteName: "Crewboard", type: "website", description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e2f4ff" },
    { media: "(prefers-color-scheme: dark)", color: "#141c6e" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: lights }} />
      </head>
      <body className="bg-background font-sans text-foreground antialiased">
        <EveryClick>{children}</EveryClick>
      </body>
    </html>
  );
}
