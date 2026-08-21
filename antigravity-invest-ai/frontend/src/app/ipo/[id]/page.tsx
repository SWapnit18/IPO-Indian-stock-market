// frontend/src/app/ipo/[id]/page.tsx
"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, TrendingUp, ShieldAlert, Award, FileText } from "lucide-react";

export default function IpoDetail() {
  const { id } = useParams();
  const [ipo, setIpo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:8000/api/ipos/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setIpo(data);
        setLoading(false);
      })
      .catch(() => {
        // Fallback mock detail
        setIpo({
          "id": "speciality-medicines",
          "name": "Speciality Medicines Ltd",
          "symbol": "SPML",
          "overview": {
            "business_description": "Speciality Medicines Limited engages in the procurement, distribution, and warehousing of Active Pharmaceutical Ingredients (APIs) and specialty formulations across India. They serve major pharmaceutical companies by providing certified raw materials.",
            "industry": "Pharmaceuticals & Healthcare",
            "competitors": ["Aarti Drugs", "Neuland Labs", "Solara Active"],
            "promoters": ["Dr. Rajesh Patel", "Mrs. Neha Patel"]
          },
          "financials": {
            "years": [2022, 2023, 2024, 2025, 2026],
            "revenue": [24.5, 38.2, 55.4, 78.1, 114.8],
            "profit": [1.8, 3.2, 5.1, 7.9, 14.8],
            "ebitda": [3.1, 5.2, 8.4, 12.1, 22.5],
            "eps": [1.80, 3.20, 5.10, 7.90, 14.80],
            "net_worth": [12.0, 15.2, 20.3, 28.2, 43.0],
            "cash_flow": [0.8, 1.4, 2.1, 3.8, 5.4]
          },
          "ratios": {
            "roe": "34.4%",
            "roce": "28.5%",
            "debt_equity": "0.24",
            "pat_margin": "12.8%",
            "ebitda_margin": "19.6%"
          },
          "risk_analysis": {
            "industry_risk": "High regulatory oversight on pharmaceutical factories.",
            "debt_risk": "Low leverage with safe interest coverage.",
            "regulatory_risk": "Strict environmental rules governing API chemical waste disposal.",
            "litigation_risk": "No major pending litigation issues reported."
          },
          "ai_score": {
            "fundamental_score": 85,
            "demand_score": 75,
            "risk_score": 24,
            "overall_score": 78,
            "rating": "Strong Apply",
            "confidence_pct": 82
          }
        });
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <Link href="/ipo" className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
        <ArrowLeft className="w-4 h-4" /> Back to IPO Corner
      </Link>

      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <span className="text-xs font-semibold text-blue-500 uppercase tracking-widest">{ipo.overview.industry}</span>
          <h1 className="text-3xl font-extrabold mt-1">{ipo.name}</h1>
          <span className="text-slate-500 text-xs font-semibold block mt-0.5">{ipo.symbol} · PROSPECTUS OVERVIEW</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core Financials & Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Overview */}
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-lg font-bold mb-3">Business Overview</h2>
            <p className="text-slate-300 text-sm leading-relaxed">{ipo.overview.business_description}</p>
            
            <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-800/60 text-sm">
              <div>
                <span className="text-slate-500 text-xs block">Key Promoters</span>
                <span className="font-semibold text-slate-200 mt-1 block">{ipo.overview.promoters.join(", ")}</span>
              </div>
              <div>
                <span className="text-slate-500 text-xs block">Peer Competitors</span>
                <span className="font-semibold text-slate-200 mt-1 block">{ipo.overview.competitors.join(", ")}</span>
              </div>
            </div>
          </div>

          {/* Profitability table */}
          <div className="glass-panel rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800/80">
              <h2 className="text-lg font-bold">5-Year Historical Financials</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs text-slate-500 bg-slate-900/50 uppercase border-b border-slate-800/80">
                  <tr>
                    <th className="px-6 py-4">Metric (INR Cr)</th>
                    {ipo.financials.years.map((y: number) => (
                      <th key={y} className="px-6 py-4">{y}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  <tr className="hover:bg-slate-900/20">
                    <td className="px-6 py-4 font-semibold text-slate-400">Total Revenue</td>
                    {ipo.financials.revenue.map((r: any, idx: number) => (
                      <td key={idx} className="px-6 py-4 font-bold text-slate-200">₹{r} Cr</td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-900/20">
                    <td className="px-6 py-4 font-semibold text-slate-400">Net Profit (PAT)</td>
                    {ipo.financials.profit.map((p: any, idx: number) => (
                      <td key={idx} className="px-6 py-4 text-emerald-400 font-bold">₹{p} Cr</td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-900/20">
                    <td className="px-6 py-4 font-semibold text-slate-400">EBITDA</td>
                    {ipo.financials.ebitda.map((e: any, idx: number) => (
                      <td key={idx} className="px-6 py-4">₹{e} Cr</td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-900/20">
                    <td className="px-6 py-4 font-semibold text-slate-400">Basic EPS</td>
                    {ipo.financials.eps.map((e: any, idx: number) => (
                      <td key={idx} className="px-6 py-4">₹{e}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* AI score rating */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl text-center relative overflow-hidden">
            <h2 className="text-md font-bold mb-4 flex items-center justify-center gap-2">
              <Award className="w-5 h-5 text-blue-500" /> AI Rating Analyzer
            </h2>
            
            <div className="w-28 h-28 rounded-full border-4 border-slate-800 flex flex-col items-center justify-center mx-auto my-4 bg-slate-900/40">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">AI Index</span>
              <span className="text-3xl font-extrabold text-blue-400 mt-1">{ipo.ai_score.overall_score}</span>
              <span className="text-[10px] text-slate-400">/ 100</span>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <span className="text-slate-500 text-xs block">AI Target Suggestion</span>
                <span className="text-xl font-bold text-emerald-400 mt-1 block">{ipo.ai_score.rating}</span>
              </div>
              
              <div className="flex justify-between items-center text-xs text-slate-400 px-4 pt-4 border-t border-slate-800/60">
                <span>Confidence Rating</span>
                <span className="font-bold text-blue-400">{ipo.ai_score.confidence_pct}%</span>
              </div>
            </div>
          </div>

          {/* Ratios summary */}
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-md font-bold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" /> Key Financial Ratios
            </h2>
            <div className="space-y-3.5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Return on Equity (ROE)</span>
                <span className="font-bold text-slate-200">{ipo.ratios.roe}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Return on Capital (ROCE)</span>
                <span className="font-bold text-slate-200">{ipo.ratios.roce}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Debt / Equity Ratio</span>
                <span className="font-bold text-slate-200">{ipo.ratios.debt_equity}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">PAT Profit Margin</span>
                <span className="font-bold text-emerald-400">{ipo.ratios.pat_margin}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
