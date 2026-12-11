import localFont from "next/font/local";
import { JetBrains_Mono, Newsreader } from "next/font/google";

// Clash Display — display/heading font (Fontshare, ITF Free Font License)
export const clashDisplay = localFont({
  src: "../app/fonts/ClashDisplay-Variable.woff2",
  display: "swap",
  variable: "--font-clash-display",
  weight: "200 700",
});

// Satoshi — body/UI font (Fontshare, ITF Free Font License)
export const satoshi = localFont({
  src: [
    {
      path: "../app/fonts/Satoshi-Variable.woff2",
      weight: "300 900",
      style: "normal",
    },
    {
      path: "../app/fonts/Satoshi-VariableItalic.woff2",
      weight: "300 900",
      style: "italic",
    },
  ],
  display: "swap",
  variable: "--font-satoshi",
});

// Newsreader — serif font for blog headings and body text
export const newsreader = Newsreader({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-newsreader",
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

// JetBrains Mono — small labels, metrics and code. Without it, font-mono fell back to Courier.
export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
  weight: ["400", "500", "600"],
});
