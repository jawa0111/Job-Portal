import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/lib/providers";
import Navbar from "@/components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "JobPortal | Find Your Next Role",
  description: "Connect with employers and candidates. Browse jobs, apply, and hire on a professional network.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <Navbar />
          <div style={{ marginTop: '72px', display: 'flex', flexDirection: 'column', flex: 1 }}>
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
