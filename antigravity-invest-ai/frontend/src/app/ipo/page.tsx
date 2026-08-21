// frontend/src/app/ipo/page.tsx
"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { TrendingUp, Award, Layers } from "lucide-react";

export default function IpoCorner() {
  const [ipos, setIpos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:8000/api/ipos")
      .then((res) => res.json())
      .then((data) => {
        setIpos(data);
        setLoading(false);
      })
      .catch(() => {
        // Fallback default mock listings
        setIpos([
          {
            "id": "speciality-medicines",
            "name": "Speciality Medicines Ltd",
            "symbol": "SPML",
            "price_low": 117.00,
            "price_high": 124.00,
            "lot_size": 1000,
            "issue_size_cr": 45.0,
            "open_date": "2026-03-20",
            "close_date": "2026-03-24",
            "status": "open",
            "gmp_value": 18.00,
            "sub_total": 7.15,
            "composite_score": 75,
            "recommendation": "APPLY"
          },
          {
            "id": "central-mine",
            "name": "Central Mine Planning and Design Institute",
            "symbol": "CMPDI",
            "price_low": 163.00,
            "price_high": 171.00,
            "lot_size": 80,
            "issue_size_cr": 850.0,
            "open_date": "2026-03-20",
            "close_date": "2026-03-24",
            "status": "open",
            "gmp_value": 25.00,
            "sub_total": 1.82,
            "composite_score": 68,
            "recommendation": "APPLY"
          }
        ]);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">IPO Intelligence Corner</h1>
        <p className="text-slate-400 text-sm mt-1">Detailed prospectus analysis, Grey Market Premiums, and AI subscription triggers</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ipos.map((ipo) => {
          const gmpPct = ((ipo.gmp_value / ipo.price_high) * 100).toFixed(1);
          return (
            <div key={ipo.id} className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h2 className="text-xl font-bold">{ipo.name}</h2>
                    <span className="text-xs font-semibold text-slate-500 tracking-widest">{ipo.symbol}</span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    ipo.recommendation === "APPLY" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                  }`}>
                    {ipo.recommendation}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div>
                    <span className="text-slate-500 text-xs block">Price Band</span>
                    <span className="text-md font-bold mt-0.5 block">₹{ipo.price_low} - ₹{ipo.price_high}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs block">Lot Size</span>
                    <span className="text-md font-bold mt-0.5 block">{ipo.lot_size} Shares</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs block">Issue Size</span>
                    <span className="text-md font-bold mt-0.5 block">₹{ipo.issue_size_cr} Cr</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs block">Grey Market Premium</span>
                    <span className="text-md font-bold text-emerald-400 mt-0.5 block">₹{ipo.gmp_value} (+{gmpPct}%)</span>
                  </div>
                </div>

                {/* Subscriptions progress */}
                <div className="mt-6 space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-400">Total Subscription</span>
                    <span className="text-blue-400">{ipo.sub_total}x</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full" 
                      style={{ width: `${Math.min(ipo.sub_total * 10, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/60 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-500" />
                  <div>
                    <span className="text-[10px] text-slate-500 block">AI Score</span>
                    <span className="text-sm font-bold block">{ipo.composite_score} / 100</span>
                  </div>
                </div>
                
                {/* Link to detail page */}
                <Link 
                  href={`/ipo/${ipo.id}`}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                >
                  Deep Analysis
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
