import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chawla Trading Company | Grain Merchant Gajsinghpur",
  description:
    "Official website of Chawla Trading Company (Proprietor: Hari Krishan Chawla / Honey). Grain Commission Agent & Merchant at 58-B, Dhan Mandi, Gajsinghpur. GSTIN: 08AGSPC7684A1Z7.",
  keywords: [
    "Chawla Trading Company",
    "Chawla Trading Company Gajsinghpur",
    "Grain Merchant Gajsinghpur",
    "Dhan Mandi Gajsinghpur commission agent",
    "Hari Krishan Chawla Honey",
  ],
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WholesaleStore",
    "name": "Chawla Trading Company",
    "image": "https://yourdomain.com/favicon.ico",
    "telephone": "+919414506063",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "58-B, Dhan Mandi",
      "addressLocality": "Gajsinghpur",
      "addressRegion": "Rajasthan",
      "postalCode": "335024",
      "addressCountry": "IN",
    },
    "taxID": "08AGSPC7684A1Z7",
    "founder": {
      "@type": "Person",
      "name": "Hari Krishan Chawla",
      "alternateName": "Honey",
    },
  };

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}