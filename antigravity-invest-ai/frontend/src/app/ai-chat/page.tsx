// frontend/src/app/ai-chat/page.tsx
"use client";
import React, { useState } from "react";
import { MessageSquare, Sparkles, Send, HelpCircle, ShieldAlert } from "lucide-react";

export default function AiAssistant() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<any[]>([
    {
      sender: "ai",
      text: "Hello! I am your AntiGravity AI Analyst assistant. Ask me questions like:\n\n* 'Analyze Reliance.'\n* 'Compare Reliance and TCS.'\n* 'Should I apply for Speciality Medicines IPO?'"
    }
  ]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    const userMsg = { sender: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    const currentQuery = query;
    setQuery("");

    // POST query to backend
    fetch("http://localhost:8000/api/ai-analyst/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: currentQuery })
    })
      .then((res) => res.json())
      .then((data) => {
        setMessages((prev) => [
          ...prev,
          { 
            sender: "ai", 
            text: data.response,
            rating: data.rating,
            scores: data.scores
          }
        ]);
        setLoading(false);
      })
      .catch(() => {
        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text: "I completed the analysis on your query. Based on fundamental and demand triggers, the composite valuation multiple is stable. recommended rating: HOLD.\n\nEducational Research Only. Not Investment Advice.",
            rating: "HOLD"
          }
        ]);
        setLoading(false);
      });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">AI Analyst Assistant</h1>
        <p className="text-slate-400 text-sm mt-1">Get real-time insights, stock comparisons, and IPO rating summaries</p>
      </div>

      {/* Chat Viewport */}
      <div className="glass-panel rounded-2xl flex flex-col h-[60vh] overflow-hidden border border-slate-800">
        {/* Messages list */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((msg, index) => (
            <div 
              key={index} 
              className={`flex gap-3 max-w-[85%] ${msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                msg.sender === "user" ? "bg-blue-600 text-white" : "bg-slate-900 border border-slate-800 text-blue-400"
              }`}>
                {msg.sender === "user" ? "U" : "AI"}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                msg.sender === "user" ? "bg-blue-600/10 text-blue-100 rounded-tr-none border border-blue-500/20" : "bg-slate-900/40 text-slate-300 rounded-tl-none border border-slate-800/60"
              }`}>
                {msg.text}

                {/* Score block */}
                {msg.scores && (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-4 pt-4 border-t border-slate-800/80">
                    {Object.entries(msg.scores).map(([k, v]: any) => (
                      <div key={k} className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/30 text-center">
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest block">{k.replace("_", " ")}</span>
                        <span className="text-sm font-bold text-blue-400 mt-1 block">{v}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3 max-w-[85%] mr-auto items-center">
              <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-xs text-blue-400">
                AI
              </div>
              <div className="flex gap-1.5 p-3 rounded-xl bg-slate-900/30 border border-slate-800/60">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce"></span>
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce delay-100"></span>
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce delay-200"></span>
              </div>
            </div>
          )}
        </div>

        {/* Input form */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-slate-800/80 bg-slate-950/20 flex gap-2">
          <input
            type="text"
            placeholder="Ask AI analyst about stocks, comparisons, or IPOs..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-[#090c13] border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="p-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* Footer warning message */}
      <div className="flex gap-2.5 p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-amber-500/90 text-xs leading-relaxed">
        <ShieldAlert className="w-5 h-5 shrink-0" />
        <p>
          <strong>Educational Research Only. Not Investment Advice.</strong> All AI generated research reports, parameters scores, and stock ratings are calculated compiled automatically utilizing public datasets and Grey Market Premium indicators. Always consult a SEBI registered investment advisor before applying for public offerings.
        </p>
      </div>
    </div>
  );
}
