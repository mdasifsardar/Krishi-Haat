import { Geist, Geist_Mono } from "next/font/google";
import MotionProvider from "@/components/motion/motion-provider";
import LenisProvider from "@/components/shared/lenis-provider";
import Navbar from "@/components/shared/navbar";
import Footer from "@/components/shared/footer";
import { Toaster } from "@/components/ui/sonner";
import "lenis/dist/lenis.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "KrishiHaat | Farm to Home Harvest Pre-orders",
  description: "Browse open harvest batches from verified farm groups on KrishiHaat.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LenisProvider>
          <MotionProvider>
            <Navbar />
            <div className="w-full flex-1">{children}</div>
            <Footer />
          </MotionProvider>
        </LenisProvider>
        {/* Keep Better Auth feedback available across all app routes. */}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
