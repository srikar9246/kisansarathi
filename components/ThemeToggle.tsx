
import React from 'react';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ isDark, onToggle }) => {
  return (
    <button
      onClick={onToggle}
      className="relative w-20 h-10 rounded-full glass border border-white/20 dark:border-primary/20 flex items-center transition-all duration-500 hover:scale-105 active:scale-95 shadow-xl group overflow-hidden"
      aria-label="Toggle Theme"
    >
      {/* Background Track Glow */}
      <div className={`absolute inset-0 transition-opacity duration-700 ${isDark ? 'bg-primary/20 opacity-100' : 'bg-orange-400/10 opacity-100'}`} />
      
      {/* Internal Track Decorative Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px)`, backgroundSize: '8px 8px' }} />

      {/* Icons Layer */}
      <div className="absolute inset-0 flex justify-between items-center px-2.5 z-0 pointer-events-none">
        <span className={`material-symbols-outlined text-sm transition-all duration-500 ${!isDark ? 'text-orange-500 scale-110 opacity-100' : 'text-slate-500 opacity-20 scale-75'}`}>
          light_mode
        </span>
        <span className={`material-symbols-outlined text-sm transition-all duration-500 ${isDark ? 'text-glow scale-110 opacity-100' : 'text-slate-500 opacity-20 scale-75'}`}>
          dark_mode
        </span>
      </div>

      {/* Sliding Bio-Core (Thumb) */}
      <div 
        className={`absolute top-1 left-1 size-8 rounded-full transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) z-10 flex items-center justify-center shadow-[0_0_15px_rgba(0,0,0,0.2)]
          ${isDark 
            ? 'translate-x-10 bg-gradient-to-br from-glow to-primary' 
            : 'translate-x-0 bg-gradient-to-br from-orange-300 to-amber-500'}`}
      >
        {/* Thumb Inner Glow */}
        <div className="absolute inset-0 rounded-full animate-pulse-slow opacity-50 bg-white blur-sm" />
        
        {/* Central Core Dot */}
        <div className="relative size-1.5 bg-white rounded-full shadow-[0_0_8px_white]" />
        
        {/* Scanning Line Effect inside Thumb */}
        <div className="absolute inset-0 overflow-hidden rounded-full opacity-20">
          <div className="w-full h-0.5 bg-white absolute top-0 animate-[scan_2s_linear_infinite]" />
        </div>
      </div>

      {/* Outer Rim Shine */}
      <div className="absolute inset-0 rounded-full border border-white/10 group-hover:border-primary/40 transition-colors pointer-events-none" />
      
      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(400%); }
        }
      `}</style>
    </button>
  );
};

export default ThemeToggle;
