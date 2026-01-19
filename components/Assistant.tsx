
import React, { useState, useEffect, useRef } from 'react';
import { getCropAdvice, getLocationFromCoords, getEnvironmentalParams } from '../services/geminiService';
import { fetchOpenMeteoWeather } from '../services/weatherService';
import { translations } from '../translations';

interface AssistantProps {
  language: string;
}

interface CropRecommendation {
  cropName: string;
  reason: string;
  expectedYield: string;
  riskFactors: string[];
  marketDemand: string;
}

const Assistant: React.FC<AssistantProps> = ({ language }) => {
  const [soilType, setSoilType] = useState('LOAMY');
  const [region, setRegion] = useState('India');
  const [season, setSeason] = useState('Kharif');
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [advice, setAdvice] = useState<CropRecommendation[] | null>(null);
  
  const timeoutRef = useRef<number | null>(null);
  const isFirstLoad = useRef(true);
  const t = translations[language] || translations.English;

  useEffect(() => {
    if (isFirstLoad.current) {
      detectLocation();
      isFirstLoad.current = false;
    }
  }, []);

  const detectLocation = () => {
    if ("geolocation" in navigator) {
      setIsDetecting(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setCoords({ lat: latitude, lng: longitude });
          try {
            const detectedName = await getLocationFromCoords(latitude, longitude);
            setRegion(detectedName);
            syncEnvironmentalParams(detectedName);
          } catch (err) {
            console.error("Location resolution failed:", err);
          } finally {
            setIsDetecting(false);
          }
        },
        () => setIsDetecting(false)
      );
    }
  };

  const syncEnvironmentalParams = async (loc: string) => {
    if (!loc || loc.length < 3) return;
    try {
      const params = await getEnvironmentalParams(loc);
      if (params.soilType) {
        const normalizedSoil = params.soilType.toUpperCase();
        if (['LOAMY', 'CLAY', 'SANDY'].includes(normalizedSoil)) setSoilType(normalizedSoil);
      }
      if (params.cycle) {
        const validSeasons = ['Kharif', 'Rabi', 'Zaid'];
        if (validSeasons.includes(params.cycle)) setSeason(params.cycle);
      }
    } catch (err) {
      console.error("Auto-sync failed:", err);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setAdvice(null);
    setError(null);
    try {
      let weatherContext = null;
      if (coords) {
        weatherContext = await fetchOpenMeteoWeather(coords.lat, coords.lng);
      }
      
      const data = await getCropAdvice(soilType, region, season, weatherContext, language);
      setAdvice(data);
    } catch (err: any) {
      console.error("AI Assistant error:", err);
      setError("Unable to generate suggestions. Please check your connection.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-right-6 duration-700 max-w-7xl mx-auto pb-20 px-4">
      <div className="flex flex-col md:flex-row md:items-center gap-5 justify-between">
        <div className="flex items-center gap-5">
          <div className="size-16 rounded-[1.5rem] bg-primary text-accent flex items-center justify-center shadow-xl shadow-primary/20">
            <span className="material-symbols-outlined text-4xl">psychology</span>
          </div>
          <div>
            <h1 className="text-4xl font-display font-black text-slate-800 dark:text-white uppercase tracking-tight">Crop Recommendation Engine</h1>
            <p className="text-sm font-bold text-primary uppercase tracking-[0.2em] opacity-80">Location + Season + Soil + Weather Synergy</p>
          </div>
        </div>
        
        {coords && (
          <div className="glass px-6 py-3 rounded-2xl flex items-center gap-3 border-primary/20">
            <div className="size-2 bg-glow rounded-full animate-pulse" />
            <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Weather Telemetry Active</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 items-start">
        {/* Left Column: Configuration */}
        <div className="xl:col-span-4">
          <div className="glass dark:bg-[#0c1a15]/40 p-8 rounded-[3.5rem] border border-slate-200 dark:border-white/5 space-y-10 shadow-2xl">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-slate-500 tracking-[0.3em] pl-1">Target Location</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-primary opacity-50">location_on</span>
                  <input 
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl py-4 pl-12 pr-6 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                    placeholder="E.g. Punjab, India"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase text-slate-500 tracking-[0.3em] pl-1">Agricultural Season</label>
                <div className="flex gap-2 bg-slate-100 dark:bg-white/5 p-1.5 rounded-2xl border border-slate-200 dark:border-white/5">
                  {['Kharif', 'Rabi', 'Zaid'].map((s) => (
                    <button 
                      key={s}
                      onClick={() => setSeason(s)}
                      className={`flex-1 py-3 rounded-xl text-[10px] font-black transition-all ${season === s ? 'bg-primary text-white shadow-lg' : 'text-slate-400 hover:text-primary'}`}
                    >
                      {s.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase text-slate-500 tracking-[0.3em] pl-1">Soil Texture</label>
                <div className="grid grid-cols-3 gap-2">
                  {['LOAMY', 'CLAY', 'SANDY'].map((type) => (
                    <button 
                      key={type}
                      onClick={() => setSoilType(type)}
                      className={`py-3 rounded-xl text-[10px] font-black transition-all border ${soilType === type ? 'bg-primary text-white border-primary/50' : 'bg-white dark:bg-white/5 text-slate-400 border-slate-200 dark:border-white/5 hover:border-primary/40'}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-6 rounded-[2.5rem] bg-primary hover:bg-secondary text-white text-[13px] font-black uppercase tracking-[0.5em] shadow-xl transition-all disabled:opacity-50 active:scale-95 flex items-center justify-center gap-3"
            >
              {isGenerating ? (
                <>
                  <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>ANALYZING ECO-SYSTEM...</span>
                </>
              ) : "CALCULATE OPTIMAL CROPS"}
            </button>
          </div>
        </div>

        {/* Right Column: Recommendations */}
        <div className="xl:col-span-8 space-y-10">
          {error && (
             <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-12 rounded-[3.5rem] flex flex-col items-center gap-4 text-center">
               <span className="material-symbols-outlined text-6xl">error</span>
               <p className="font-bold text-lg">{error}</p>
             </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {isGenerating ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="glass dark:bg-white/5 rounded-[4rem] h-[400px] animate-pulse border border-slate-200 dark:border-white/5" />
              ))
            ) : advice ? (
              advice.map((crop, i) => (
                <div key={i} className="glass dark:bg-white/5 p-10 rounded-[4rem] border border-slate-200 dark:border-white/10 space-y-6 hover:-translate-y-2 transition-all shadow-xl group relative overflow-hidden">
                   <div className="flex items-center gap-6">
                      <div className="size-20 rounded-[2.5rem] bg-gradient-to-br from-primary to-glow flex items-center justify-center text-white shadow-xl group-hover:rotate-12 transition-transform">
                        <span className="material-symbols-outlined text-4xl">eco</span>
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-3xl font-display font-black text-slate-800 dark:text-white leading-tight">{crop.cropName}</h4>
                        <div className="flex items-center gap-2">
                           <span className="size-2 bg-primary rounded-full" />
                           <span className="text-[10px] text-primary font-black uppercase tracking-[0.2em]">{crop.expectedYield} per Acre</span>
                        </div>
                      </div>
                   </div>

                   <p className="text-sm text-slate-600 dark:text-accent/60 leading-relaxed font-medium">
                     {crop.reason}
                   </p>

                   <div className="grid grid-cols-1 gap-4 pt-6 border-t border-slate-200 dark:border-white/5">
                      <div className="space-y-2">
                         <div className="flex items-center gap-2 text-red-500/80">
                            <span className="material-symbols-outlined text-lg">warning</span>
                            <span className="text-[9px] font-black uppercase tracking-widest">Risk Factors</span>
                         </div>
                         <div className="flex flex-wrap gap-2">
                            {crop.riskFactors.map((risk, idx) => (
                              <span key={idx} className="px-3 py-1 bg-red-500/5 text-red-500/70 border border-red-500/10 rounded-full text-[9px] font-bold">
                                {risk}
                              </span>
                            ))}
                         </div>
                      </div>

                      <div className="space-y-2">
                         <div className="flex items-center gap-2 text-primary">
                            <span className="material-symbols-outlined text-lg">trending_up</span>
                            <span className="text-[9px] font-black uppercase tracking-widest">Market Pulse</span>
                         </div>
                         <p className="text-xs font-bold text-slate-500 dark:text-accent/40 italic">
                           {crop.marketDemand}
                         </p>
                      </div>
                   </div>
                   
                   <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                      <span className="material-symbols-outlined text-[100px] text-primary select-none pointer-events-none">agriculture</span>
                   </div>
                </div>
              ))
            ) : !error && (
              <div className="col-span-full h-[500px] glass dark:bg-white/5 border border-dashed border-slate-300 dark:border-white/10 rounded-[4rem] flex flex-col items-center justify-center text-center p-12 space-y-6 opacity-40">
                 <div className="size-24 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[60px] text-primary">cognition</span>
                 </div>
                 <div className="space-y-2">
                   <h3 className="text-4xl font-display font-black tracking-widest uppercase text-slate-800 dark:text-white">Strategy Matrix Ready</h3>
                   <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Configure your farm variables and launch analysis</p>
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Assistant;
