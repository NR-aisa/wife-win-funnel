import type { Metadata } from "next";
import { Archivo, Hind_Siliguri } from "next/font/google";
import "./globals.css";

const hind = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["800", "900"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "তুমি কোন ধরনের scammer? — বউয়ের সাথে জিতুন লাইভ সেশন",
  description:
    "বউয়ের সাথে তর্কে সবাই একভাবে হারে না — টাইপ অনুযায়ী হারার স্টাইল আলাদা। ৳99 লাইভ সেশনে জানুন আপনার স্ক্যামার টাইপ, AI যুগের ডেভেলপার রোডম্যাপ ও ৭ দিনের লিখিত মানি-ব্যাক গ্যারান্টি।",
  openGraph: {
    title: "তুমি কোন ধরনের scammer? — বউয়ের সাথে জিতুন",
    description:
      "একটা প্রশ্নের উত্তর দাও, তারপর দেখো বউয়ের সাথে তর্কে জেতার কৌশলটা তোমার টাইপ অনুযায়ী কীভাবে বদলে যায়।",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "/images/hero-wife-win.jpg", width: 1200, height: 800 }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${hind.variable} ${archivo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
