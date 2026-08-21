// frontend/src/components/Sidebar.tsx
"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  TrendingUp, 
  Search, 
  PieChart, 
  Calculator, 
  MessageSquare, 
  Sparkles 
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  
  const menuItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "IPO Corner", href: "/ipo", icon: TrendingUp },
    { name: "Stock Analysis", href: "/stock", icon: Search },
    { name: "Portfolio", href: "/portfolio", icon: PieChart },
    { name: "Calculators", href: "/calculators", icon: Calculator },
    { name: "AI Assistant", href: "/ai-chat", icon: MessageSquare }
  ];

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 fixed top-0 bottom-0 left-0 bg-[#090d16] border-r border-slate-800 z-30">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-blue-500 animate-pulse" />
          <span className="font-bold text-lg tracking-wider bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            ANTIGRAVITY
          </span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? "bg-blue-600/10 border-l-4 border-blue-500 text-blue-400 font-semibold"
                    : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#090d16]/95 backdrop-blur-md border-t border-slate-800 flex justify-around py-2 z-40">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg text-xs transition-colors duration-200 ${
                isActive ? "text-blue-400" : "text-slate-500 hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
