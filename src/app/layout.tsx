import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import { Header } from "@/components/Header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Prompt Master — write great AI prompts",
  description:
    "Describe your idea, answer a few quick questions, and get a clear, token-efficient prompt plus the best AI tool for the job.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-slate-50">
        <AuthProvider>
          <Header />
          {children}
          <footer className="py-6 text-center text-xs text-slate-400">
            Prompt Master · Free and open source · Powered by open models on Groq
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
