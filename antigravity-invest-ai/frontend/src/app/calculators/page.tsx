// frontend/src/app/calculators/page.tsx
"use client";
import React, { useState } from "react";
import { Calculator, Percent, Sparkles, AlertCircle } from "lucide-react";

export default function InvestmentCalculators() {
  const [activeTab, setActiveTab] = useState("sip");
  
  // SIP Calculator State
  const [monthlySip, setMonthlySip] = useState(5000);
  const [sipYears, setSipYears] = useState(10);
  const [sipReturn, setSipReturn] = useState(12);
  const [sipResult, setSipResult] = useState<any>(null);

  // CAGR Calculator State
  const [initialCagr, setInitialCagr] = useState(10000);
  const [finalCagr, setFinalCagr] = useState(25000);
  const [cagrYears, setCagrYears] = useState(5);
  const [cagrResult, setCagrResult] = useState<any>(null);

  const calculateSip = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Call backend endpoint or compute locally
    fetch("http://localhost:8000/api/calculators/sip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        monthly_investment: monthlySip,
        years: sipYears,
        expected_return: sipReturn
      })
    })
      .then((res) => res.json())
      .then((data) => {
        setSipResult(data);
      })
      .catch(() => {
        const r = (sipReturn / 100) / 12;
        const n = sipYears * 12;
        const total = monthlySip * (((1 + r) ** n - 1) / r) * (1 + r);
        const invested = monthlySip * n;
        setSipResult({
          invested_amount: invested,
          wealth_created: total - invested,
          total_value: total
        });
      });
  };

  const calculateCagr = (e: React.FormEvent) => {
    e.preventDefault();
    fetch("http://localhost:8000/api/calculators/cagr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        initial_value: initialCagr,
        final_value: finalCagr,
        years: cagrYears
      })
    })
      .then((res) => res.json())
      .then((data) => {
        setCagrResult(data.cagr_pct);
      })
      .catch(() => {
        const cagr = ((finalCagr / initialCagr) ** (1 / cagrYears) - 1) * 100;
        setCagrResult(cagr.toFixed(2));
      });
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Investment Calculators</h1>
        <p className="text-slate-400 text-sm mt-1">Estimate capital gains, compound rates, and bidding margins</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1.5 rounded-xl bg-slate-900 border border-slate-800 w-fit">
        <button
          onClick={() => setActiveTab("sip")}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === "sip" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          SIP Calculator
        </button>
        <button
          onClick={() => setActiveTab("cagr")}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === "cagr" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          CAGR Calculator
        </button>
      </div>

      {/* SIP View */}
      {activeTab === "sip" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-blue-500" /> Systematic Investment Plan
            </h2>
            <form onSubmit={calculateSip} className="space-y-4">
              <div>
                <label className="text-slate-400 text-xs block mb-1">Monthly Investment (₹)</label>
                <input
                  type="number"
                  value={monthlySip}
                  onChange={(e) => setMonthlySip(parseInt(e.target.value))}
                  className="w-full bg-[#0d121e]/80 border border-slate-800 rounded-xl p-3 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-slate-400 text-xs block mb-1">Expected Annual Return (%)</label>
                <input
                  type="number"
                  value={sipReturn}
                  onChange={(e) => setSipReturn(parseInt(e.target.value))}
                  className="w-full bg-[#0d121e]/80 border border-slate-800 rounded-xl p-3 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-slate-400 text-xs block mb-1">Time Horizon (Years)</label>
                <input
                  type="number"
                  value={sipYears}
                  onChange={(e) => setSipYears(parseInt(e.target.value))}
                  className="w-full bg-[#0d121e]/80 border border-slate-800 rounded-xl p-3 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors mt-2"
              >
                Compute Future Value
              </button>
            </form>
          </div>

          {/* SIP Results Display */}
          {sipResult ? (
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Future Projections</h3>
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div>
                    <span className="text-slate-500 text-xs block">Invested Capital</span>
                    <span className="text-xl font-bold mt-1">₹{sipResult.invested_amount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs block">Compounded Wealth</span>
                    <span className="text-xl font-bold text-emerald-400 mt-1">₹{sipResult.wealth_created.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-slate-800/80">
                <span className="text-slate-500 text-xs block">Total Estimated Maturity Value</span>
                <span className="text-3xl font-extrabold text-blue-400 mt-1 block">₹{sipResult.total_value.toLocaleString()}</span>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-6 rounded-2xl flex items-center justify-center text-slate-500 text-sm">
              <AlertCircle className="w-5 h-5 mr-2" /> Enter values and press calculate to compile projections.
            </div>
          )}
        </div>
      )}

      {/* CAGR View */}
      {activeTab === "cagr" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Percent className="w-5 h-5 text-blue-500" /> Compound Annual Growth Rate
            </h2>
            <form onSubmit={calculateCagr} className="space-y-4">
              <div>
                <label className="text-slate-400 text-xs block mb-1">Initial Principal (₹)</label>
                <input
                  type="number"
                  value={initialCagr}
                  onChange={(e) => setInitialCagr(parseInt(e.target.value))}
                  className="w-full bg-[#0d121e]/80 border border-slate-800 rounded-xl p-3 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-slate-400 text-xs block mb-1">Maturity Value (₹)</label>
                <input
                  type="number"
                  value={finalCagr}
                  onChange={(e) => setFinalCagr(parseInt(e.target.value))}
                  className="w-full bg-[#0d121e]/80 border border-slate-800 rounded-xl p-3 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-slate-400 text-xs block mb-1">Horizon (Years)</label>
                <input
                  type="number"
                  value={cagrYears}
                  onChange={(e) => setCagrYears(parseInt(e.target.value))}
                  className="w-full bg-[#0d121e]/80 border border-slate-800 rounded-xl p-3 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors mt-2"
              >
                Compute CAGR
              </button>
            </form>
          </div>

          {/* CAGR Results Display */}
          {cagrResult ? (
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-center items-center py-12">
              <span className="text-slate-400 text-sm uppercase tracking-widest font-semibold">Calculated CAGR</span>
              <span className="text-5xl font-extrabold text-blue-400 mt-4">{cagrResult}%</span>
              <span className="text-slate-500 text-xs mt-3 block text-center">Annualized compound return rate generated by the asset over {cagrYears} years.</span>
            </div>
          ) : (
            <div className="glass-panel p-6 rounded-2xl flex items-center justify-center text-slate-500 text-sm">
              <AlertCircle className="w-5 h-5 mr-2" /> Enter values and press calculate to compile projections.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
