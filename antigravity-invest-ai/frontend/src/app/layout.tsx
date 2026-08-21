// frontend/src/app/layout.tsx
import type { Metadata } from "next";
import React from "react";
import Sidebar from "../components/Sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "AntiGravity Invest AI",
  description: "Production grade investment intelligence platform for Indian retail investors",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#07090e] text-[#f1f5f9] min-h-screen font-sans selection:bg-blue-600 selection:text-white">
        <div className="flex min-h-screen">
          {/* Sidebar drawer navigation */}
          <Sidebar />
          
          {/* Main viewport */}
          <main className="flex-1 lg:pl-64 min-w-0">
            <div className="p-4 md:p-8 max-w-7xl mx-auto pb-24 lg:pb-8">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
