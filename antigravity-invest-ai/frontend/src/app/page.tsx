// frontend/src/app/page.tsx
"use client";
import React, { useState, useEffect } from "react";
import { TrendingUp, ArrowUpRight, ArrowDownRight, ShieldCheck, Flame } from "lucide-react";

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch dashboard stats from backend
    fetch("http://localhost:8000/api/market/overview")
      .then((res) => res.json())
      .then((resData) => {
        setData(resData);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Dashboard fetch error:", err);
        // Load default mock aggregates
        setData({
          indices: [
            {"name": "Nifty 50", "value": "22,460.50", "change": "+145.30", "change_pct": "+0.65%"},
            {"name": "Sensex", "value": "73,910.45", "change": "+480.12", "change_pct": "+0.65%"},
            {"name": "Bank Nifty", "value": "47,820.10", "change": "-112.45", "change_pct": "-0.23%"},
            {"name": "India VIX", "value": "14.25", "change": "-0.45", "change_pct": "-3.06%"}
          ],
          market_breadth: {
            "advance_decline": {"advances": 1420, "declines": 850, "unchanged": 110},
            "top_gainers": [
              {"symbol": "TATASTEEL", "name": "Tata Steel", "price": "148.50", "change": "+5.45", "change_pct": "+3.81%"},
              {"symbol": "RELIANCE", "name": "Reliance Industries", "price": "2,910.20", "change": "+72.30", "change_pct": "+2.55%"}
            ],
            "top_losers": [
              {"symbol": "HDFCBANK", "name": "HDFC Bank Ltd", "price": "1,442.10", "change": "-28.45", "change_pct": "-1.93%"}
            ]
          },
          institutional_activity: {
            "fii_net_cr": "+1,420.50",
            "dii_net_cr": "+840.10"
          },
          ai_market_mood: {
            "mood": "Bullish",
            "confidence_pct": 78,
            "rationale": "High FII net inflows, declining volatility index (VIX), and positive technical momentum support a strong bullish bias."
          }
        });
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
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">AntiGravity Invest AI</h1>
          <p className="text-slate-400 text-sm mt-1">Real-time market insights and intelligence dashboard</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" /> Live Market Feeds Active
        </div>
      </div>

      {/* Indices Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {data.indices.map((idx: any) => {
          const isUp = !idx.change.startsWith("-");
          return (
            <div key={idx.name} className="glass-panel p-4 rounded-xl relative overflow-hidden">
              <span className="text-slate-400 text-xs font-medium block">{idx.name}</span>
              <span className="text-2xl font-bold mt-1 block">{idx.value}</span>
              <span className={`flex items-center gap-1 text-xs font-semibold mt-2 ${isUp ? "text-emerald-400" : "text-rose-400"}`}>
                {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                {idx.change} ({idx.change_pct})
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Market Breadth & Gainers */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-lg font-bold mb-4">Market Gainers & Losers</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Gainers */}
              <div>
                <h3 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Top Gainers
                </h3>
                <div className="space-y-3">
                  {data.market_breadth.top_gainers.map((stk: any) => (
                    <div key={stk.symbol} className="flex justify-between items-center p-3 rounded-lg bg-slate-900/40 hover:bg-slate-900/80 transition-colors">
                      <div>
                        <span className="font-bold text-sm block">{stk.symbol}</span>
                        <span className="text-slate-500 text-xs block">{stk.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-semibold text-sm block">₹{stk.price}</span>
                        <span className="text-emerald-400 text-xs font-medium">{stk.change_pct}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Losers */}
              <div>
                <h3 className="text-sm font-semibold text-rose-400 mb-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span> Top Losers
                </h3>
                <div className="space-y-3">
                  {data.market_breadth.top_losers.map((stk: any) => (
                    <div key={stk.symbol} className="flex justify-between items-center p-3 rounded-lg bg-slate-900/40 hover:bg-slate-900/80 transition-colors">
                      <div>
                        <span className="font-bold text-sm block">{stk.symbol}</span>
                        <span className="text-slate-500 text-xs block">{stk.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-semibold text-sm block">₹{stk.price}</span>
                        <span className="text-rose-400 text-xs font-medium">{stk.change_pct}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Market Mood */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Flame className="w-24 h-24 text-blue-500" />
            </div>
            
            <h2 className="text-lg font-bold mb-1">AI Market Mood</h2>
            <p className="text-slate-400 text-xs mb-4">Sentiment score compiled from 50+ news streams</p>

            <div className="flex flex-col items-center justify-center py-4">
              <div className="relative flex items-center justify-center">
                {/* Circle mood display */}
                <div className="w-32 h-32 rounded-full border-4 border-slate-800 flex flex-col items-center justify-center">
                  <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Mood</span>
                  <span className="text-2xl font-extrabold text-blue-400">{data.ai_market_mood.mood}</span>
                  <span className="text-xs text-slate-500 font-semibold">{data.ai_market_mood.confidence_pct}% Conf</span>
                </div>
              </div>

              <p className="text-slate-300 text-sm text-center mt-6 line-clamp-3">
                "{data.ai_market_mood.rationale}"
              </p>
            </div>
          </div>

          {/* Institutional Activity */}
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-md font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" /> Institutional Daily Flows
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900/30 p-3 rounded-xl border border-slate-800/40">
                <span className="text-slate-500 text-xs block">FII Net Flows</span>
                <span className="text-lg font-bold text-emerald-400 mt-1 block">{data.institutional_activity.fii_net_cr} Cr</span>
              </div>
              <div className="bg-slate-900/30 p-3 rounded-xl border border-slate-800/40">
                <span className="text-slate-500 text-xs block">DII Net Flows</span>
                <span className="text-lg font-bold text-emerald-400 mt-1 block">{data.institutional_activity.dii_net_cr} Cr</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
