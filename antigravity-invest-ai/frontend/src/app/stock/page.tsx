// frontend/src/app/stock/page.tsx
"use client";
import React, { useState } from "react";
import { Search, DollarSign, Activity, Percent, BookOpen } from "lucide-react";

export default function StockAnalysis() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [selectedStock, setSelectedStock] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    
    // Call backend search
    fetch(`http://localhost:8000/api/stocks/search?q=${query}`)
      .then((res) => res.json())
      .then((data) => {
        setResults(data);
        setLoading(false);
      })
      .catch(() => {
        setResults([
          {"symbol": "RELIANCE", "company_name": "Reliance Industries Ltd", "industry": "Oil, Gas, Retail & Telecom"}
        ]);
        setLoading(false);
      });
  };

  const selectStock = (symbol: string) => {
    setLoading(true);
    fetch(`http://localhost:8000/api/stocks/${symbol}`)
      .then((res) => res.json())
      .then((data) => {
        setSelectedStock(data);
        setLoading(false);
      })
      .catch(() => {
        setSelectedStock({
          "symbol": "RELIANCE",
          "company_name": "Reliance Industries Ltd",
          "overview": {
            "current_price": 2910.20,
            "market_cap_cr": 1968500.0,
            "enterprise_value_cr": 2145000.0,
            "sector": "Energy & Conglomerate",
            "industry": "Oil, Gas, Retail & Telecom"
          },
          "valuation": {
            "pe_ratio": 26.8,
            "pb_ratio": 2.45,
            "peg_ratio": 1.82,
            "ev_ebitda": 15.4
          },
          "profitability": {
            "roe": "11.2%",
            "roce": "12.4%",
            "net_margin": "8.8%",
            "operating_margin": "14.2%"
          },
          "financial_strength": {
            "debt_cr": 320000.0,
            "cash_cr": 142000.0,
            "debt_equity": 0.45,
            "interest_coverage": 4.82
          },
          "growth": {
            "revenue_growth": "+12.4%",
            "profit_growth": "+9.8%",
            "eps_growth": "+8.9%"
          },
          "shareholding": {
            "quarters": ["Q2_25", "Q3_25", "Q4_25", "Q1_26"],
            "promoters": [50.39, 50.39, 50.39, 50.39],
            "fii": [22.10, 21.85, 22.05, 22.15],
            "dii": [16.42, 16.60, 16.52, 16.48],
            "public": [11.09, 11.16, 11.04, 10.98]
          }
        });
        setLoading(false);
      });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Stock Analysis Screener</h1>
        <p className="text-slate-400 text-sm mt-1">Screener-style lookup for financial parameters, balance sheets, and valuations</p>
      </div>

      {/* Search Header Form */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute top-3 left-3 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search by Symbol or Company Name (e.g. RELIANCE, TCS)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-[#0d121e]/80 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors"
        >
          Search
        </button>
      </form>

      {/* Search results list */}
      {results.length > 0 && !selectedStock && (
        <div className="glass-panel p-4 rounded-xl divide-y divide-slate-800/60">
          {results.map((stk) => (
            <div 
              key={stk.symbol} 
              onClick={() => selectStock(stk.symbol)}
              className="flex justify-between items-center py-3 px-2 hover:bg-slate-900/40 cursor-pointer rounded-lg transition-colors"
            >
              <div>
                <span className="font-bold text-blue-400 block">{stk.symbol}</span>
                <span className="text-slate-400 text-sm block">{stk.company_name}</span>
              </div>
              <span className="text-xs text-slate-500 font-medium">{stk.industry}</span>
            </div>
          ))}
        </div>
      )}

      {/* Detailed Stock View */}
      {selectedStock && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="glass-panel p-6 rounded-2xl flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-blue-500 uppercase tracking-widest">{selectedStock.overview.sector}</span>
              <h2 className="text-2xl font-extrabold mt-1">{selectedStock.company_name}</h2>
              <span className="text-slate-400 text-sm block mt-0.5">{selectedStock.symbol} · NSE Listed</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 block">Current Market Price</span>
              <span className="text-3xl font-extrabold text-blue-400 block mt-1">₹{selectedStock.overview.current_price}</span>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel p-4 rounded-xl">
              <span className="text-slate-500 text-xs block">Market Capitalization</span>
              <span className="text-md font-bold block mt-1">₹{selectedStock.overview.market_cap_cr.toLocaleString()} Cr</span>
            </div>
            <div className="glass-panel p-4 rounded-xl">
              <span className="text-slate-500 text-xs block">P/E Ratio</span>
              <span className="text-md font-bold block mt-1">{selectedStock.valuation.pe_ratio}x</span>
            </div>
            <div className="glass-panel p-4 rounded-xl">
              <span className="text-slate-500 text-xs block">EV / EBITDA</span>
              <span className="text-md font-bold block mt-1">{selectedStock.valuation.ev_ebitda}x</span>
            </div>
            <div className="glass-panel p-4 rounded-xl">
              <span className="text-slate-500 text-xs block">Debt / Equity</span>
              <span className="text-md font-bold block mt-1">{selectedStock.financial_strength.debt_equity}x</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Profitability */}
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Percent className="w-5 h-5 text-blue-500" /> Profitability & Returns
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/30 p-3 rounded-lg border border-slate-800/40">
                  <span className="text-slate-500 text-xs block">Return on Equity (ROE)</span>
                  <span className="text-lg font-bold text-slate-200 mt-0.5 block">{selectedStock.profitability.roe}</span>
                </div>
                <div className="bg-slate-900/30 p-3 rounded-lg border border-slate-800/40">
                  <span className="text-slate-500 text-xs block">Return on Capital (ROCE)</span>
                  <span className="text-lg font-bold text-slate-200 mt-0.5 block">{selectedStock.profitability.roce}</span>
                </div>
                <div className="bg-slate-900/30 p-3 rounded-lg border border-slate-800/40">
                  <span className="text-slate-500 text-xs block">Net Profit Margin</span>
                  <span className="text-lg font-bold text-slate-200 mt-0.5 block">{selectedStock.profitability.net_margin}</span>
                </div>
                <div className="bg-slate-900/30 p-3 rounded-lg border border-slate-800/40">
                  <span className="text-slate-500 text-xs block">Operating Margin</span>
                  <span className="text-lg font-bold text-slate-200 mt-0.5 block">{selectedStock.profitability.operating_margin}</span>
                </div>
              </div>
            </div>

            {/* Financial Strength */}
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-500" /> Leverage & Solvency
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Total Leverage / Debt</span>
                  <span className="font-semibold">₹{selectedStock.financial_strength.debt_cr.toLocaleString()} Cr</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Liquid Cash & Equivalents</span>
                  <span className="font-semibold">₹{selectedStock.financial_strength.cash_cr.toLocaleString()} Cr</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Interest Coverage Ratio</span>
                  <span className="font-semibold text-emerald-400">{selectedStock.financial_strength.interest_coverage}x</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
