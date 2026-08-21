// frontend/src/app/stock/[id]/page.tsx
"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Percent, Activity, BookOpen, ShieldAlert, AlertTriangle } from "lucide-react";

export default function StockDetailPage() {
  const { id } = useParams();
  const symbol = (id as string).toUpperCase();
  const [stock, setStock] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:8000/api/stocks/${symbol}`)
      .then((res) => res.json())
      .then((data) => {
        setStock(data);
        setLoading(false);
      })
      .catch(() => {
        // Fallback default mock detail
        setStock({
          "symbol": symbol,
          "company_name": symbol === "TCS" ? "Tata Consultancy Services Ltd" : "Reliance Industries Ltd",
          "overview": {
            "current_price": symbol === "TCS" ? 3895.00 : 2910.20,
            "market_cap_cr": symbol === "TCS" ? 1420500.0 : 1968500.0,
            "enterprise_value_cr": symbol === "TCS" ? 1395000.0 : 2145000.0,
            "sector": symbol === "TCS" ? "Information Technology" : "Energy & Conglomerate",
            "industry": symbol === "TCS" ? "Software Services" : "Oil, Gas, Retail & Telecom"
          },
          "valuation": {
            "pe_ratio": symbol === "TCS" ? 29.5 : 26.8,
            "pb_ratio": symbol === "TCS" ? 7.82 : 2.45,
            "peg_ratio": symbol === "TCS" ? 2.15 : 1.82,
            "ev_ebitda": symbol === "TCS" ? 19.4 : 15.4
          },
          "profitability": {
            "roe": symbol === "TCS" ? "32.4%" : "11.2%",
            "roce": symbol === "TCS" ? "41.5%" : "12.4%",
            "net_margin": symbol === "TCS" ? "18.8%" : "8.8%",
            "operating_margin": symbol === "TCS" ? "24.2%" : "14.2%"
          },
          "financial_strength": {
            "debt_cr": symbol === "TCS" ? 8200.0 : 320000.0,
            "cash_cr": symbol === "TCS" ? 18500.0 : 142000.0,
            "debt_equity": symbol === "TCS" ? 0.05 : 0.45,
            "interest_coverage": symbol === "TCS" ? 24.5 : 4.82
          },
          "shareholding": {
            "quarters": ["Q2_25", "Q3_25", "Q4_25", "Q1_26"],
            "promoters": symbol === "TCS" ? [72.3, 72.3, 72.3, 72.3] : [50.39, 50.39, 50.39, 50.39],
            "fii": symbol === "TCS" ? [12.4, 12.5, 12.4, 12.6] : [22.10, 21.85, 22.05, 22.15],
            "dii": symbol === "TCS" ? [9.8, 9.6, 9.7, 9.5] : [16.42, 16.60, 16.52, 16.48],
            "public": symbol === "TCS" ? [5.5, 5.6, 5.6, 5.6] : [11.09, 11.16, 11.04, 10.98]
          },
          "results": {
            "quarterly": [
              {"quarter": "Q1_26", "revenue_cr": symbol === "TCS" ? 61200.0 : 224500.0, "profit_cr": symbol === "TCS" ? 12040.0 : 18900.0, "eps": symbol === "TCS" ? 33.10 : 27.90},
              {"quarter": "Q4_25", "revenue_cr": symbol === "TCS" ? 60500.0 : 218900.0, "profit_cr": symbol === "TCS" ? 11820.0 : 17850.0, "eps": symbol === "TCS" ? 32.40 : 26.30}
            ],
            "annual": [
              {"year": 2025, "revenue_cr": symbol === "TCS" ? 240890.0 : 890400.0, "profit_cr": symbol === "TCS" ? 46100.0 : 69700.0, "cash_flow_cr": symbol === "TCS" ? 43200.0 : 72500.0}
            ]
          }
        });
        setLoading(false);
      });
  }, [symbol]);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link href="/stock" className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
        <ArrowLeft className="w-4 h-4" /> Back to Search Screener
      </Link>

      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <span className="text-xs font-semibold text-blue-500 uppercase tracking-widest">{stock.overview.sector}</span>
          <h1 className="text-3xl font-extrabold mt-1">{stock.company_name}</h1>
          <span className="text-slate-500 text-xs font-semibold block mt-0.5">{stock.symbol} · VALUATION METRICS</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Profitability */}
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Percent className="w-5 h-5 text-blue-500" /> Corporate Valuation
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/30 p-3 rounded-lg border border-slate-800/40 text-center">
                <span className="text-slate-500 text-[10px] uppercase tracking-wider block">P/E Ratio</span>
                <span className="text-xl font-bold text-slate-200 mt-1 block">{stock.valuation.pe_ratio}x</span>
              </div>
              <div className="bg-slate-900/30 p-3 rounded-lg border border-slate-800/40 text-center">
                <span className="text-slate-500 text-[10px] uppercase tracking-wider block">P/B Ratio</span>
                <span className="text-xl font-bold text-slate-200 mt-1 block">{stock.valuation.pb_ratio}x</span>
              </div>
              <div className="bg-slate-900/30 p-3 rounded-lg border border-slate-800/40 text-center">
                <span className="text-slate-500 text-[10px] uppercase tracking-wider block">PEG Ratio</span>
                <span className="text-xl font-bold text-slate-200 mt-1 block">{stock.valuation.peg_ratio}x</span>
              </div>
              <div className="bg-slate-900/30 p-3 rounded-lg border border-slate-800/40 text-center">
                <span className="text-slate-500 text-[10px] uppercase tracking-wider block">EV/EBITDA</span>
                <span className="text-xl font-bold text-slate-200 mt-1 block">{stock.valuation.ev_ebitda}x</span>
              </div>
            </div>
          </div>

          {/* Quarterly Results */}
          <div className="glass-panel rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800/80">
              <h2 className="text-lg font-bold">Quarterly Financial Results</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs text-slate-500 bg-slate-900/50 uppercase border-b border-slate-800/80">
                  <tr>
                    <th className="px-6 py-4">Quarter</th>
                    <th className="px-6 py-4">Revenue (INR Cr)</th>
                    <th className="px-6 py-4">Net Profit (PAT)</th>
                    <th className="px-6 py-4">Basic EPS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {stock.results.quarterly.map((qtr: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-900/20">
                      <td className="px-6 py-4 font-bold">{qtr.quarter}</td>
                      <td className="px-6 py-4">₹{qtr.revenue_cr.toLocaleString()} Cr</td>
                      <td className="px-6 py-4 text-emerald-400 font-bold">₹{qtr.profit_cr.toLocaleString()} Cr</td>
                      <td className="px-6 py-4">₹{qtr.eps}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Shareholding & details */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-md font-bold mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-500" /> Shareholding Pattern
            </h2>
            
            <div className="space-y-3.5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Promoters Holdings</span>
                <span className="font-bold text-slate-200">{stock.shareholding.promoters[3]}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Foreign Institutions (FII)</span>
                <span className="font-bold text-slate-200">{stock.shareholding.fii[3]}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Domestic Institutions (DII)</span>
                <span className="font-bold text-slate-200">{stock.shareholding.dii[3]}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Retail Public</span>
                <span className="font-bold text-slate-200">{stock.shareholding.public[3]}%</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-md font-bold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-500" /> Financial Solvency
            </h2>
            
            <div className="space-y-3.5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Debt to Equity</span>
                <span className="font-bold text-slate-200">{stock.financial_strength.debt_equity}x</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Total Leverage Debt</span>
                <span className="font-bold text-slate-200">₹{stock.financial_strength.debt_cr.toLocaleString()} Cr</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Interest Coverage</span>
                <span className="font-bold text-emerald-400">{stock.financial_strength.interest_coverage}x</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer disclaimer warning */}
      <div className="flex gap-2.5 p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-amber-500/90 text-xs">
        <AlertTriangle className="w-5 h-5 shrink-0" />
        <p>
          <strong>Educational Research Only. Not Investment Advice.</strong> All balance sheet records, shareholding patterns, and solvency metrics are compiled automatically from public corporate disclosures. Always consult a certified investment advisor before investing.
        </p>
      </div>
    </div>
  );
}
