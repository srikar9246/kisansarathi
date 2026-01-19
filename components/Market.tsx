
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getMarketData } from '../services/geminiService';
import { translations } from '../translations';

interface MarketProps {
  language: string;
}

const Market: React.FC<MarketProps> = ({ language }) => {
  const [crop, setCrop] = useState('');
  const [location, setLocation] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [marketResult, setMarketResult] = useState<{ text: string, sources: any[] } | null>(null);
  const t = translations[language] || translations.English;

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!crop.trim()) return;

    setIsSearching(true);
    setMarketResult(null);
    setError(null);
    try {
      const result = await getMarketData(crop, location || 'India', language);
      setMarketResult(result);
    } catch (err: any) {
      console.error("Market search error:", err);
      const errMsg = err.message?.toLowerCase() || "";
      if (errMsg.includes('429') || errMsg.includes('quota')) {
        setError("Search limit reached. Please wait a minute.");
      } else {
        setError("Could not get prices. Check your connection.");
      }
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700 max-w-7xl mx-auto pb-12 px-4">
      {/* Informative Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-4">
        <div className="space-y-1">
          <h1 className="text-4xl font-display font-black text-slate-800 dark:text-white uppercase tracking-tighter">Market Intel Matrix</h1>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] opacity-70">Hierarchical Multi-Level Price Analysis</p>
        </div>
        <div className="flex gap-4">
          <div className="glass px-4 py-2 rounded-xl flex items-center gap-2 border-primary/20">
            <span className="material-symbols-outlined text-sm text-primary">info</span>
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">
              Continent → Country → State → District → City
            </span>
          </div>
        </div>
      </div>

      {/* Input Section */}
      <form onSubmit={handleSearch} className="glass dark:bg-white/5 p-8 rounded-[2.5rem] border border-slate-200 dark:border-white/10 shadow-2xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-primary opacity-50 group-focus-within:opacity-100 transition-opacity">eco</span>
            <input
              type="text"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              placeholder="Crop name (e.g. Rice, Cotton, Onion)"
              className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl py-5 pl-12 pr-6 text-sm focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all font-bold text-slate-800 dark:text-white"
              required
            />
          </div>
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary opacity-50 group-focus-within:opacity-100 transition-opacity">location_on</span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Continent, Country, State, District, or City"
              className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl py-5 pl-12 pr-6 text-sm focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all font-bold text-slate-800 dark:text-white"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={isSearching}
          className="w-full py-5 rounded-2xl bg-primary hover:bg-secondary text-white text-xs font-black uppercase tracking-[0.4em] shadow-2xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
        >
          {isSearching ? (
            <>
              <div className="size-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              <span>SYNCING WITH GLOBAL MANDIS...</span>
            </>
          ) : "GENERATE AGRI-PRICE REPORT"}
        </button>
      </form>

      {/* Report Section */}
      <div className="w-full min-h-[500px]">
        {error && (
          <div className="glass border-red-500/20 bg-red-500/5 p-12 rounded-[3rem] text-center space-y-4 animate-in fade-in">
            <span className="material-symbols-outlined text-red-500 text-6xl">error</span>
            <p className="text-xl font-bold text-red-500">{error}</p>
            <button onClick={handleSearch} className="px-8 py-3 bg-red-500 text-white rounded-xl font-black uppercase text-[10px] tracking-widest">Retry Search</button>
          </div>
        )}

        {marketResult ? (
          <div className="bg-white/95 dark:bg-[#081C15]/95 rounded-[3.5rem] border border-slate-200 dark:border-white/5 p-8 md:p-14 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] relative overflow-hidden animate-in zoom-in-95 duration-700">
            {/* Background Texture Grid */}
            <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
              style={{ backgroundImage: `linear-gradient(to right, #2D6A4F 1px, transparent 1px), linear-gradient(to bottom, #2D6A4F 1px, transparent 1px)`, backgroundSize: '40px 40px' }} />

            {/* Top Layout */}
            <div className="flex flex-col md:flex-row justify-between items-start mb-12 relative z-10 border-b border-slate-100 dark:border-white/5 pb-8">
              <div className="space-y-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-lg">analytics</span>
                  </div>
                  <span className="text-[10px] font-black text-primary/60 dark:text-glow/60 uppercase tracking-widest">REAL-TIME TELEMETRY</span>
                </div>
                <h2 className="text-7xl font-display font-black text-slate-800 dark:text-white capitalize tracking-tighter leading-none">{crop}</h2>
                <p className="text-[12px] font-black text-slate-400 dark:text-accent/30 uppercase tracking-[0.5em] mt-4">IN {location || 'Global Markets'}</p>
              </div>

              <div className="mt-8 md:mt-0">
                <div className="bg-slate-50 dark:bg-white/5 px-8 py-6 rounded-[2rem] border border-slate-200 dark:border-white/10 flex flex-col items-end shadow-sm backdrop-blur-md">
                  <div className="text-[9px] font-black text-primary/60 dark:text-glow/40 uppercase tracking-widest mb-1">SIGNAL TIMESTAMP</div>
                  <div className="text-lg font-black text-slate-800 dark:text-white tabular-nums">
                    {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="relative p-6 md:p-10 rounded-[2.5rem] border border-slate-100 dark:border-white/5 bg-slate-50/30 dark:bg-white/[0.01] mb-12 overflow-x-auto">
              <div className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-display prose-headings:font-black prose-p:font-medium prose-p:text-slate-600 dark:prose-p:text-slate-300">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h3: ({ node, ...props }) => (
                      <div className="flex items-center gap-3 mt-10 mb-6">
                        <span className="material-symbols-outlined text-primary text-xl">label_important</span>
                        <h3 className="text-lg font-black uppercase tracking-wider text-primary bg-primary/10 px-4 py-2 rounded-xl inline-block m-0 border border-primary/20" {...props} />
                      </div>
                    ),
                    table: ({ node, ...props }) => (
                      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 my-8 shadow-sm">
                        <table className="w-full text-left text-sm" {...props} />
                      </div>
                    ),
                    thead: ({ node, ...props }) => (
                      <thead className="bg-primary/5 text-primary uppercase text-xs font-black tracking-widest" {...props} />
                    ),
                    th: ({ node, ...props }) => (
                      <th className="px-6 py-4" {...props} />
                    ),
                    td: ({ node, ...props }) => (
                      <td className="px-6 py-4 border-t border-slate-100 dark:border-white/5 font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap" {...props} />
                    ),
                    strong: ({ node, ...props }) => (
                      <strong className="text-primary dark:text-glow bg-primary/10 dark:bg-glow/10 px-1.5 py-0.5 rounded-md border border-primary/20 shadow-sm inline-block transform hover:scale-105 transition-transform font-black" {...props} />
                    ),
                    li: ({ node, ...props }) => (
                      <li className="flex items-start gap-2 my-2" {...props}>
                        <span className="material-symbols-outlined text-primary text-sm mt-1">check_circle</span>
                        <span>{props.children}</span>
                      </li>
                    ),
                    ul: ({ node, ...props }) => (
                      <ul className="list-none pl-0 space-y-2" {...props} />
                    )
                  }}
                >
                  {marketResult.text}
                </ReactMarkdown>
              </div>
            </div>

            {/* Grounding Sources */}
            {marketResult.sources && marketResult.sources.length > 0 && (
              <div className="pt-8 border-t border-slate-100 dark:border-white/5 relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="size-6 rounded-md bg-primary/10 flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary text-xs">verified_user</span>
                  </div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em]">VERIFIED PRICE CHANNELS</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {marketResult.sources.map((source, i) => (
                    <a
                      key={i}
                      href={source.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[10px] font-bold text-slate-600 dark:text-glow hover:bg-primary hover:text-white dark:hover:bg-primary transition-all flex items-center gap-3 group"
                    >
                      <span className="material-symbols-outlined text-sm opacity-50 group-hover:opacity-100">link</span>
                      {source.title && source.title.length > 35 ? source.title.substring(0, 35) + '...' : (source.title || 'Official Index')}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : isSearching ? (
          <div className="glass dark:bg-white/5 rounded-[3rem] h-[500px] flex flex-col items-center justify-center space-y-8 animate-in fade-in">
            <div className="relative scale-150">
              <div className="size-16 rounded-full border-4 border-primary border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl text-primary animate-pulse">radar</span>
              </div>
            </div>
            <div className="text-center space-y-3">
              <p className="text-2xl font-display font-black uppercase tracking-[0.3em] text-primary">SCANNING HIERARCHY</p>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Aggregating state and district level data points...</p>
            </div>
          </div>
        ) : (
          <div className="glass h-[500px] rounded-[3rem] border-dashed border-2 border-slate-200 dark:border-white/5 flex flex-col items-center justify-center opacity-30 text-center p-12 space-y-6">
            <div className="size-24 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center">
              <span className="material-symbols-outlined text-[60px] text-primary/30">stacked_bar_chart</span>
            </div>
            <div className="space-y-2">
              <p className="text-3xl font-display font-black uppercase tracking-widest text-slate-800 dark:text-white">AWAITING INPUT</p>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Enter a crop and a location to start the multi-level analysis</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Market;
