
import React, { useState } from 'react';
import { TOOLS } from '../constants';

interface LandingPageProps {
  onEnterDashboard: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onEnterDashboard }) => {
  const [activeTool, setActiveTool] = useState<string | null>(null);

  return (
    <div className="relative min-h-screen pt-24 pb-20 overflow-hidden">
      {/* Background Visuals */}
      <div className="fixed inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-all duration-[20s] ease-linear animate-[pulse-slow_20s_infinite]"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=2500")' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-darkBg/70 via-darkBg/40 to-darkBg/90 dark:block hidden" />
        <div className="absolute inset-0 bg-gradient-to-b from-lightBg/80 via-lightBg/50 to-lightBg/95 dark:hidden block" />
        <div className="absolute inset-0 opacity-10 dark:opacity-30" 
             style={{ backgroundImage: `linear-gradient(to right, #40916C 1px, transparent 1px), linear-gradient(to bottom, #40916C 1px, transparent 1px)`, backgroundSize: '60px 60px' }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 h-full flex flex-col items-center justify-center min-h-[calc(100vh-120px)]">
        <div className="text-center mb-16 space-y-6 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full glass border-primary/20 shadow-xl">
            <span className="size-2 bg-primary rounded-full animate-pulse"></span>
            <span className="text-primary dark:text-accent font-black tracking-[0.3em] text-[11px] uppercase">Kisan Sarathi Intelligence</span>
          </div>
          <h1 className="font-display text-5xl md:text-8xl font-black tracking-tight text-slate-900 dark:text-white leading-[0.85]">
            A Genius Toolkit for <br/> <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-glow drop-shadow-sm">Modern Farming</span>
          </h1>
          <p className="text-slate-600 dark:text-accent/70 text-lg md:text-2xl max-w-3xl mx-auto font-medium leading-relaxed">
            Revolutionizing agriculture through real-time AI diagnosis, market insights, and sustainable precision farming.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
             <button 
              onClick={onEnterDashboard}
              className="w-full sm:w-auto px-12 py-5 rounded-2xl bg-primary hover:bg-secondary text-white font-black uppercase text-xs tracking-widest shadow-2xl shadow-primary/30 hover:-translate-y-1 transition-all active:scale-95"
             >
                Launch Dashboard
             </button>
             <button className="w-full sm:w-auto px-12 py-5 rounded-2xl glass text-slate-700 dark:text-accent font-black uppercase text-xs tracking-widest hover:bg-white/20 transition-all border border-primary/20">
                How it Works
             </button>
          </div>
        </div>

        <div className="relative flex items-center justify-center w-full max-w-[600px] aspect-square">
          <div className="absolute inset-0 flex items-center justify-center opacity-30 dark:opacity-20">
            <div className="w-full h-full border border-primary/20 rounded-full animate-spin-slow" />
            <div className="absolute w-3/4 h-3/4 border border-primary/30 rounded-full animate-spin-slow" style={{ animationDirection: 'reverse' }} />
          </div>

          <div className="relative z-20 group cursor-pointer" onClick={onEnterDashboard}>
            <div className="absolute inset-0 bg-primary/20 blur-3xl animate-pulse-slow rounded-full group-hover:bg-glow/40 transition-all" />
            <div className="size-32 md:size-48 rounded-full glass flex items-center justify-center text-primary dark:text-glow border-2 border-primary/50 shadow-[0_0_80px_rgba(45,106,79,0.3)] animate-glow-pulse">
              <span className="material-symbols-outlined text-7xl md:text-9xl group-hover:scale-110 transition-transform duration-500">agriculture</span>
            </div>
            <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 whitespace-nowrap text-center">
              <div className="font-display font-black text-2xl md:text-3xl tracking-wider text-slate-800 dark:text-accent uppercase">
                {activeTool ? activeTool : "Kisan Sarathi"}
              </div>
              <div className="text-[10px] font-black tracking-[0.4em] text-primary dark:text-secondary uppercase animate-pulse">
                {activeTool ? "Ready to Launch" : "Select a Module"}
              </div>
            </div>
          </div>

          {TOOLS.map((tool, idx) => {
            const angle = (idx * 360) / TOOLS.length;
            const radius = window.innerWidth < 768 ? 160 : 260;
            const rad = (angle * Math.PI) / 180;
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;

            return (
              <button
                key={tool.id}
                onMouseEnter={() => setActiveTool(tool.name)}
                onMouseLeave={() => setActiveTool(null)}
                onClick={onEnterDashboard}
                className="petal absolute z-30 group p-3 md:p-5 rounded-3xl glass hover:bg-primary/20 dark:hover:bg-white/10 hover:border-primary/50 border border-primary/10 shadow-2xl transition-all"
                style={{ transform: `translate(${x}px, ${y}px)` }}
              >
                <div className={`size-14 md:size-16 rounded-2xl bg-gradient-to-br ${tool.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                  <span className="material-symbols-outlined text-3xl">{tool.icon}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
