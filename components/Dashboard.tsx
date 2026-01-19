
import React from 'react';
import { translations } from '../translations';

interface DashboardProps {
  language: string;
  onNavigate: (view: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ language, onNavigate }) => {
  const t = translations[language] || translations.English;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
           <h1 className="text-4xl font-display font-black text-slate-800 dark:text-white">{t.dashboard.title}</h1>
           <p className="text-slate-500 dark:text-accent/50 text-sm font-medium">{t.dashboard.subtitle}</p>
        </div>
        <div className="flex gap-2">
           <button className="px-5 py-2.5 rounded-xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition-all">{t.common.export}</button>
           <button className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-lg shadow-primary/20 hover:bg-secondary transition-all">{t.common.addField}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Alerts & Weather */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass p-6 rounded-[2.5rem] border-primary/10 hover:border-primary/30 transition-all group cursor-pointer" onClick={() => onNavigate('weather')}>
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-4xl">partly_cloudy_day</span>
                </div>
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{t.dashboard.weatherStation}</span>
              </div>
              <div className="flex items-end gap-3 mb-2">
                <div className="text-5xl font-display font-black text-slate-800 dark:text-white">24°C</div>
                <div className="text-lg font-bold text-slate-500 dark:text-accent/60 pb-1">Partly Cloudy</div>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-secondary">
                 <span className="material-symbols-outlined text-sm">trending_up</span>
                 +2°C vs Yesterday
              </div>
            </div>

            <div className="glass p-6 rounded-[2.5rem] border-red-500/10 hover:border-red-500/30 transition-all group bg-red-500/5">
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 rounded-2xl bg-red-500/10 text-red-500 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-4xl">warning</span>
                </div>
                <span className="text-[10px] font-black uppercase text-red-500/60 tracking-widest">{t.dashboard.alerts}</span>
              </div>
              <div className="text-4xl font-display font-black text-slate-800 dark:text-white">Frost Hazard</div>
              <div className="text-sm font-bold text-red-500/80 mb-4">{t.dashboard.riskLevel}: Zone 4B</div>
              <button className="w-full py-3 rounded-xl bg-red-500 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-500/20">
                {t.dashboard.countermeasures}
              </button>
            </div>
          </div>

          {/* AI Insights & Recs */}
          <div className="glass p-8 rounded-[3rem] border-primary/20 relative overflow-hidden cursor-pointer" onClick={() => onNavigate('assistant')}>
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <div className="size-12 rounded-2xl bg-primary text-accent flex items-center justify-center shadow-xl shadow-primary/20">
                  <span className="material-symbols-outlined text-3xl">psychology</span>
                </div>
                <div>
                  <h3 className="text-2xl font-display font-bold text-slate-800 dark:text-white">{t.dashboard.geniusTitle}</h3>
                  <p className="text-[10px] font-black text-secondary uppercase tracking-[0.2em]">{t.dashboard.liveEngine}</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-lg font-bold text-slate-800 dark:text-white leading-tight">
                    Optimal sowing window opening soon.
                  </h4>
                  <button className="text-xs font-bold text-primary flex items-center gap-2 group">
                    View detailed soil map <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="absolute -top-10 -right-10 size-60 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />
          </div>
        </div>

        {/* Right Column: Market & Quick Actions */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-[2.5rem] border-white/5 cursor-pointer" onClick={() => onNavigate('market')}>
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold font-display text-slate-800 dark:text-white">{t.dashboard.marketWatch}</h3>
                <button className="text-[10px] font-black text-primary uppercase">{t.dashboard.globalIndex}</button>
             </div>
             <div className="space-y-1">
                {[
                  { name: 'Wheat', price: '$7.20', trend: '+1.4%', icon: 'grass', color: 'text-yellow-500' },
                  { name: 'Corn', price: '$4.50', trend: '-0.8%', icon: 'potted_plant', color: 'text-orange-400' },
                ].map((item, i) => (
                  <div key={i} className="p-4 flex items-center justify-between hover:bg-white/5 rounded-2xl transition-colors cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className={`size-10 rounded-xl glass flex items-center justify-center ${item.color} group-hover:scale-110 transition-transform`}>
                        <span className="material-symbols-outlined text-xl">{item.icon}</span>
                      </div>
                      <span className="font-bold text-slate-700 dark:text-accent/80 text-sm">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-800 dark:text-white text-sm">{item.price}</div>
                    </div>
                  </div>
                ))}
             </div>
          </div>

          {/* Quick Diagnosis Panel */}
          <div className="bg-[#1e4a42] p-8 rounded-[2.5rem] relative overflow-hidden group cursor-pointer shadow-2xl shadow-primary/30" onClick={() => onNavigate('detection')}>
            <div className="relative z-10 space-y-4">
               <div className="size-16 rounded-[1.5rem] bg-white/10 backdrop-blur-md flex items-center justify-center text-white group-hover:rotate-12 transition-transform">
                  <span className="material-symbols-outlined text-4xl">photo_camera</span>
               </div>
               <div>
                  <h3 className="text-xl font-bold text-white">{t.dashboard.diagnoseTitle}</h3>
                  <p className="text-xs text-glow/70 font-medium">{t.dashboard.diagnoseSub}</p>
               </div>
               <span className="material-symbols-outlined text-white opacity-40 group-hover:opacity-100 group-hover:translate-x-2 transition-all">arrow_forward</span>
            </div>
            <div className="absolute -bottom-10 -right-10 size-40 bg-glow/20 blur-[50px] rounded-full group-hover:scale-150 transition-transform duration-700" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
