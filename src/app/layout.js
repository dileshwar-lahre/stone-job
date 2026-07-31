import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
// 🔥 Seedha direct relative path se import kiya kalesh khatam!

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "STONENOX MATRIX",
  description: "Internal Calling CRM System for Stonenox Agents",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased bg-slate-950`}
    >
      <body className="min-h-full flex flex-col text-white selection:bg-cyan-500 selection:text-black">
        {/* 👑 Top Global Navbar */}
        <Navbar/>

        {/* ⚡ Har page ka data yahan load hoga */}
        <main className="flex-1">
          {children}
        </main>

        {/* 📱 Bottom Global Floating Menu */}
        <Footer/>
      </body>
    </html>
  );
}