import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Panel | Chawla Trading Company",
  description: "Restricted mandi rate management panel for Chawla Trading Company.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
