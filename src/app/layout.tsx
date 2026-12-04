import type { Metadata } from "next";
import { DM_Sans, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dtu-merch.vercel.app"),
  title: "DTU Merch — Daylight & Official Collegiate Hoodie",
  description:
    "400 GSM heavyweight brushed fleece DTU hoodie. Daylight at ₹1,149 • Buy 3–4 save ₹100/hoodie, Buy 5+ save ₹150/hoodie (min ₹1,049).",
  openGraph: {
    type: "website",
    url: "https://dtu-merch.vercel.app/",
    siteName: "DTU Merch",
    title: "DTU Merch — Daylight Hoodie",
    description:
      "400 GSM DTU Collegiate Hoodie. Daylight at ₹1,149. Buy 3–4 save ₹100/ea • Buy 5+ save ₹150/ea.",
    images: [
      {
        url: "/images/dtu-share-hoodie.jpg",
        secureUrl: "https://dtu-merch.vercel.app/images/dtu-share-hoodie.jpg",
        type: "image/jpeg",
        width: 1024,
        height: 605,
        alt: "DTU Merch Heritage Hoodie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DTU Merch — The DTU Heritage Hoodie",
    description:
      "400 GSM DTU Collegiate Hoodie. Classico at ₹1,299. Campus pick-up at AB4.",
    images: [
      {
        url: "/images/dtu-share-hoodie.jpg",
        alt: "DTU Merch Heritage Hoodie",
      },
    ],
  },
  icons: {
    icon: "/images/dtu-logo.jpg",
    apple: "/images/dtu-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link
          rel="preload"
          href="/models/hoodie-ts.bin"
          as="fetch"
          crossOrigin="anonymous"
        />
      </head>
      <body
        className={`${dmSans.variable} ${cormorant.variable} font-sans antialiased bg-[#FAF6EE] text-[#1E1614] selection:bg-[#781215] selection:text-[#FAF6EE]`}
      >
        {children}
      </body>
    </html>
  );
}
