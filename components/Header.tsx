
import React, { useState } from 'react';
import ThemeToggle from './ThemeToggle';
import { translations } from '../translations';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  currentView: string;
  onNavigate: (view: string) => void;
  language: string;
  onLanguageChange: (lang: string) => void;
}

const Header: React.FC<HeaderProps> = ({ isDark, onToggleTheme, currentView, onNavigate, language, onLanguageChange }) => {
  const [isLangOpen, setIsLangOpen] = useState(false);
  const t = translations[language] || translations.English;

  const navLinks = [
    { id: 'detection', label: t.nav.diagnosis },
    { id: 'market', label: t.nav.markets },
    { id: 'weather', label: t.nav.weather },
    { id: 'assistant', label: t.nav.planting },
  ];

  const languages = [
    { code: 'English', label: 'ENGLISH' },
    { code: 'Hindi', label: 'हिन्दी' },
    { code: 'Telugu', label: 'తెలుగు' },
    { code: 'Bengali', label: 'বাংলা' },
  ];

  return (
    <header className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-7xl">
      <div className="glass bg-white/40 dark:bg-darkBg/60 backdrop-blur-2xl rounded-[2rem] px-6 py-4 border border-white/20 dark:border-primary/20 flex items-center justify-between shadow-2xl">
        <div 
          className="flex items-center gap-3 cursor-pointer group shrink-0"
          onClick={() => onNavigate('detection')}
        >
          <div className="size-11 rounded-[1.2rem] bg-primary text-accent flex items-center justify-center group-hover:rotate-12 transition-all shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined font-bold">agriculture</span>
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-black tracking-tight text-slate-800 dark:text-white leading-none uppercase">
              Kisan<span className="text-primary">Sarathi</span>
            </span>
            <span className="text-[8px] font-black uppercase tracking-[0.4em] text-primary/60">Agri-Intel v2.4</span>
          </div>
        </div>

        <nav className="hidden xl:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => onNavigate(link.id)}
              className={`text-[10px] font-black uppercase tracking-[0.4em] transition-all relative py-2 ${
                currentView === link.id 
                  ? 'text-primary dark:text-glow' 
                  : 'text-slate-500 dark:text-accent/40 hover:text-primary dark:hover:text-accent'
              }`}
            >
              {link.label}
              {currentView === link.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary animate-in slide-in-from-left duration-300" />
              )}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-6">
          <div className="relative hidden sm:block">
            <button 
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 dark:bg-white/5 border border-white/20 text-[10px] font-black uppercase tracking-[0.2em] text-slate-700 dark:text-accent hover:bg-white/20 transition-all"
            >
              <span className="material-symbols-outlined text-lg">language</span>
              <span>{languages.find(l => l.code === language)?.label}</span>
            </button>
            
            {isLangOpen && (
              <div className="absolute right-0 mt-3 w-40 bg-white dark:bg-darkBg border border-primary/20 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      onLanguageChange(lang.code);
                      setIsLangOpen(false);
                    }}
                    className={`w-full text-left px-5 py-3 text-[11px] font-bold transition-colors ${
                      language === lang.code 
                        ? 'bg-primary text-white' 
                        : 'text-slate-600 dark:text-accent/60 hover:bg-primary/10'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </div>
    </header>
  );
};

export default Header;
