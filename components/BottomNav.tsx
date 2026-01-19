
import React from 'react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'detection', label: 'Detection', icon: 'lens_blur' },
    { id: 'market', label: 'Markets', icon: 'trending_up' },
    { id: 'weather', label: 'Weather', icon: 'cloud_sync' },
    { id: 'assistant', label: 'Assistant', icon: 'psychology' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[100] bg-white dark:bg-[#0c1a15] border-t border-slate-200 dark:border-white/5 px-4 py-3">
      <div className="max-w-lg mx-auto flex justify-between items-center">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === tab.id ? 'text-primary scale-110' : 'text-slate-400 dark:text-accent/30 hover:text-primary/70'
            }`}
          >
            <span className={`material-symbols-outlined text-2xl ${activeTab === tab.id ? 'fill-1' : ''}`}>
              {tab.icon}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-tighter">
              {tab.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
