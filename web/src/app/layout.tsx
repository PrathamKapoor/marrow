import type { Metadata, Viewport } from "next";
import {
  Anek_Bangla, Anek_Devanagari, Anek_Gujarati, Anek_Gurmukhi, Anek_Kannada,
  Anek_Latin, Anek_Malayalam, Anek_Odia, Anek_Tamil, Anek_Telugu,
} from "next/font/google";
import "./globals.css";

const latin = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], variable: "--f-latin" });
// Not preloaded: a browser fetches each one the first time its script is on screen.
const hi = Anek_Devanagari({ subsets: ["devanagari"], variable: "--f-hi", preload: false });
const bn = Anek_Bangla({ subsets: ["bengali"], variable: "--f-bn", preload: false });
const gu = Anek_Gujarati({ subsets: ["gujarati"], variable: "--f-gu", preload: false });
const pa = Anek_Gurmukhi({ subsets: ["gurmukhi"], variable: "--f-pa", preload: false });
const kn = Anek_Kannada({ subsets: ["kannada"], variable: "--f-kn", preload: false });
const ml = Anek_Malayalam({ subsets: ["malayalam"], variable: "--f-ml", preload: false });
const od = Anek_Odia({ subsets: ["oriya"], variable: "--f-od", preload: false });
const ta = Anek_Tamil({ subsets: ["tamil"], variable: "--f-ta", preload: false });
const te = Anek_Telugu({ subsets: ["telugu"], variable: "--f-te", preload: false });
const fonts = [latin, hi, bn, gu, pa, kn, ml, od, ta, te].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: "Marrow, live agent",
  description: "Marrow drafts the task you keep putting off and waits for your approval. Try it in the browser with your own PDF, photo or voice memo.",
};
export const viewport: Viewport = { themeColor: "#0c0a0a" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fonts}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
