import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import type { PropsWithChildren } from "react";
import { Providers } from "@/app/providers";
import { cn } from "@/lib/utils";
import "@/app/globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

/** Metadata used by the Mikanote web application shell. */
export const metadata: Metadata = {
  description: "Anime-inspired notes, tasks, and calendar planning for focused workflows.",
};

/**
 * Provides the global HTML structure, fonts, and language for Mikanote.
 *
 * @param props - Root layout props provided by Next.js.
 * @returns Application document shell.
 */
const RootLayout = ({ children }: PropsWithChildren) => {
  return (
    <html lang="en">
      <body className={cn(poppins.variable, "bg-background font-sans text-foreground")}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
};

export default RootLayout;
