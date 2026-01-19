
import React, { useState, useEffect, useRef } from 'react';
import { getGeocoding, fetchOpenMeteoWeather, getWeatherDescription } from '../services/weatherService';
import { getLocationFromCoords, getWeatherInsights } from '../services/geminiService';
import { translations } from '../translations';
import L from 'leaflet';

interface WeatherProps {
  language: string;
}

interface WeatherInsight {
  alerts: string[];
  advice: string[];
}

const Weather: React.FC<WeatherProps> = ({ language }) => {
  const [location, setLocation] = useState('');
  const [displayLocation, setDisplayLocation] = useState('Salinas, CA');
  const [isSearching, setIsSearching] = useState(false);
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [weather, setWeather] = useState<any>(null);
  const [aiInsight, setAiInsight] = useState<WeatherInsight | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [coords, setCoords] = useState<{ lat: number, lon: number }>({ lat: 36.6777, lon: -121.6555 });
  const [isMapExpanded, setIsMapExpanded] = useState(false);

  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const expandedMapRef = useRef<L.Map | null>(null);
  const expandedMapContainerRef = useRef<HTMLDivElement>(null);

  const t = translations[language] || translations.English;

  // Initialize Small Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false
      }).setView([coords.lat, coords.lon], 13);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(mapRef.current);

      mapRef.current.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        handleMapPointSelection(lat, lng);
      });
    } else {
      mapRef.current.setView([coords.lat, coords.lon], 13);
    }

    const marker = L.circleMarker([coords.lat, coords.lon], {
      color: '#2D6A4F',
      fillColor: '#95D5B2',
      fillOpacity: 1,
      radius: 8,
      weight: 2
    }).addTo(mapRef.current);

    return () => {
      marker.remove();
    };
  }, [coords]);

  // Handle Expanded Map Initialization
  useEffect(() => {
    if (isMapExpanded && expandedMapContainerRef.current) {
      if (!expandedMapRef.current) {
        expandedMapRef.current = L.map(expandedMapContainerRef.current, {
          attributionControl: false
        }).setView([coords.lat, coords.lon], 13);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
          maxZoom: 19
        }).addTo(expandedMapRef.current);

        expandedMapRef.current.on('click', (e: L.LeafletMouseEvent) => {
          const { lat, lng } = e.latlng;
          handleMapPointSelection(lat, lng);
        });
      } else {
        expandedMapRef.current.setView([coords.lat, coords.lon], 13);
      }

      setTimeout(() => {
        if (expandedMapRef.current) {
          expandedMapRef.current.invalidateSize();
        }
      }, 100);

      const marker = L.circleMarker([coords.lat, coords.lon], {
        color: '#2D6A4F',
        fillColor: '#95D5B2',
        fillOpacity: 1,
        radius: 12,
        weight: 3
      }).addTo(expandedMapRef.current);

      return () => {
        marker.remove();
      };
    } else if (!isMapExpanded && expandedMapRef.current) {
      expandedMapRef.current.remove();
      expandedMapRef.current = null;
    }
  }, [isMapExpanded, coords]);

  useEffect(() => {
    detectLocation();
  }, []);

  const handleMapPointSelection = async (lat: number, lon: number) => {
    setCoords({ lat, lon });
    setIsSearching(true);
    try {
      const name = await getLocationFromCoords(lat, lon);
      fetchByCoords(lat, lon, name);
    } catch (e) {
      fetchByCoords(lat, lon, `${lat.toFixed(2)}, ${lon.toFixed(2)}`);
    }
  };

  const detectLocation = () => {
    if ("geolocation" in navigator) {
      setIsDetecting(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setCoords({ lat: latitude, lon: longitude });
          fetchByCoords(latitude, longitude, "Local Node");
          setIsDetecting(false);
        },
        () => {
          setIsDetecting(false);
          fetchWeather("Salinas, CA");
        }
      );
    }
  };

  // Generate weather insights from Open-Meteo data (no AI needed)
  const analyzeWeatherData = (weatherData: any): WeatherInsight => {
    const alerts: string[] = [];
    const advice: string[] = [];
    const temp = weatherData.current_weather.temperature;
    const windspeed = weatherData.current_weather.windspeed;
    const weathercode = weatherData.current_weather.weathercode;

    // Temperature alerts
    if (temp > 35) {
      alerts.push('High temperature alert: Risk of heat stress on crops');
      advice.push('Increase irrigation frequency');
      advice.push('Consider shade nets for sensitive crops');
    } else if (temp < 5) {
      alerts.push('Low temperature alert: Frost risk detected');
      advice.push('Cover sensitive crops overnight');
      advice.push('Delay planting if possible');
    }

    // Wind alerts
    if (windspeed > 40) {
      alerts.push('Strong winds detected: Risk of crop damage');
      advice.push('Secure loose farming equipment');
      advice.push('Check for structural damage after windstorm');
    }

    // Rain/Storm alerts based on weather code
    if (weathercode >= 61 && weathercode <= 65) {
      alerts.push('Rain expected: Soil saturation possible');
      advice.push('Postpone pesticide application');
      advice.push('Ensure proper drainage in fields');
    } else if (weathercode >= 95) {
      alerts.push('Thunderstorm warning: Severe weather ahead');
      advice.push('Secure all outdoor equipment immediately');
      advice.push('Avoid field operations during storm');
    }

    // Good conditions
    if (alerts.length === 0 && temp >= 15 && temp <= 30) {
      advice.push('Favorable conditions for field operations');
      advice.push('Good time for planting and harvesting');
    }

    return { alerts, advice };
  };

  const fetchByCoords = async (lat: number, lon: number, label: string) => {
    setIsSearching(true);
    setIsAnalysing(true);
    setError(null);
    setDisplayLocation(label);
    try {
      const data = await fetchOpenMeteoWeather(lat, lon);
      setWeather(data);
      // AI Insights
      const insight = await getWeatherInsights(data, label, language);
      setAiInsight(insight);
    } catch (err) {
      setError("Station telemetry failed.");
    } finally {
      setIsSearching(false);
      setIsAnalysing(false);
    }
  };

  const fetchWeather = async (target: string) => {
    if (!target.trim()) return;
    setIsSearching(true);
    setIsAnalysing(true);
    setError(null);
    try {
      const geo = await getGeocoding(target);
      const newCoords = { lat: geo.latitude, lon: geo.longitude };
      setCoords(newCoords);
      const data = await fetchOpenMeteoWeather(geo.latitude, geo.longitude);
      setWeather(data);
      const cleanName = geo.name + (geo.admin1 ? `, ${geo.admin1}` : '');
      setDisplayLocation(cleanName);
      // AI Insights
      const insight = await getWeatherInsights(data, cleanName, language);
      setAiInsight(insight);
    } catch (err) {
      setError("Location link severed.");
    } finally {
      setIsSearching(false);
      setIsAnalysing(false);
    }
  };

  const getIconForCode = (code: number) => {
    if (code === 0) return 'wb_sunny';
    if (code <= 3) return 'partly_cloudy_day';
    if (code <= 48) return 'foggy';
    if (code <= 65) return 'rainy';
    if (code <= 82) return 'showers';
    if (code >= 95) return 'thunderstorm';
    return 'cloud';
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700 max-w-7xl mx-auto pb-24">
      {/* Search Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 bg-white/40 dark:bg-white/5 p-6 rounded-[2.5rem] border border-white/20 dark:border-white/5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="size-14 rounded-2xl bg-primary text-accent flex items-center justify-center shadow-lg">
            <span className="material-symbols-outlined text-3xl">satellite_alt</span>
          </div>
          <div>
            <h1 className="text-3xl font-display font-black text-slate-800 dark:text-white uppercase tracking-tighter">AGRI-WEATHER INTEL</h1>
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Real-time Satellite Telemetry</p>
          </div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); fetchWeather(location); }} className="flex-grow max-w-lg flex items-center gap-2">
          <div className="flex-grow relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-primary opacity-50">search</span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Search farm location..."
              className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl py-4 pl-12 pr-6 text-xs font-bold focus:outline-none focus:ring-4 focus:ring-primary/20 text-slate-800 dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="bg-primary hover:bg-secondary text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl active:scale-90 disabled:opacity-50"
          >
            {isSearching ? 'UPLINKING...' : 'CHECK'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Panel */}
        <div className="lg:col-span-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass dark:bg-[#0c1a15]/50 p-10 rounded-[3rem] border border-slate-200 dark:border-white/5 shadow-2xl relative overflow-hidden group">
              <div className="absolute -top-10 -right-10 size-60 bg-primary/5 blur-[80px] rounded-full pointer-events-none" />
              <div className="flex justify-between items-start mb-10">
                <div className="space-y-1 max-w-[70%]">
                  <p className="text-[9px] font-black uppercase text-slate-400 dark:text-accent/30 tracking-[0.4em]">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                  <h2 className="text-3xl font-display font-black text-slate-800 dark:text-white uppercase tracking-tighter truncate" title={displayLocation}>
                    {displayLocation}
                  </h2>
                </div>
                <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-5xl">
                    {weather ? getIconForCode(weather.current_weather.weathercode) : 'cloud'}
                  </span>
                </div>
              </div>

              <div className="flex items-end gap-2 mb-10">
                <span className="text-[100px] font-display font-black text-primary leading-none tracking-tighter">
                  {weather ? Math.round(weather.current_weather.temperature) : '--'}°
                </span>
                <span className="text-2xl font-bold text-slate-500 dark:text-accent/40 pb-5 uppercase tracking-tighter">
                  {weather ? getWeatherDescription(weather.current_weather.weathercode) : '...'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'WIND SPEED', value: weather ? `${weather.current_weather.windspeed} km/h` : '3.3 km/h', icon: 'air' },
                { label: 'DIRECTION', value: weather ? `${weather.current_weather.winddirection}°` : '186°', icon: 'navigation' },
                { label: 'VISIBILITY', value: 'High', icon: 'visibility' },
                { label: 'PRESSURE', value: '1013hPa', icon: 'compress' }
              ].map((stat, i) => (
                <div key={i} className="bg-white/80 dark:bg-white/5 p-6 rounded-[1.8rem] border border-slate-100 dark:border-white/10 shadow-sm flex flex-col justify-between hover:border-primary/30 transition-all group">
                  <span className="material-symbols-outlined text-primary/40 group-hover:text-primary transition-colors text-xl">{stat.icon}</span>
                  <div className="space-y-1">
                    <p className="text-[8px] font-black uppercase text-slate-400 tracking-[0.3em]">{stat.label}</p>
                    <p className="text-sm font-black text-slate-800 dark:text-white">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary font-bold">psychology_alt</span>
              <h3 className="text-sm font-display font-black text-slate-800 dark:text-white uppercase tracking-[0.4em]">AI FARMER INSIGHTS</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-[#0c1a15]/30 p-10 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-xl space-y-8 relative overflow-hidden group">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-red-500 text-2xl group-hover:scale-110 transition-transform">warning</span>
                  <span className="text-[10px] font-black uppercase text-red-500 tracking-[0.3em]">AGRICULTURAL ALERTS</span>
                </div>
                <div className="space-y-4">
                  {isAnalysing ? (
                    <div className="h-20 animate-pulse bg-red-500/5 rounded-xl" />
                  ) : aiInsight && aiInsight.alerts.length > 0 ? aiInsight.alerts.map((alert, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-0.5 h-auto bg-red-500/30 rounded-full" />
                      <p className="text-sm font-bold text-slate-700 dark:text-red-200/80 leading-relaxed">{alert}</p>
                    </div>
                  )) : (
                    <p className="text-xs font-bold text-slate-400 pl-4 border-l border-slate-200">Sky is clear, no alerts found.</p>
                  )}
                </div>
              </div>

              <div className="bg-white dark:bg-[#0c1a15]/30 p-10 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-xl space-y-8 group">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-2xl group-hover:scale-110 transition-transform">precision_manufacturing</span>
                  <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em]">SUGGESTED ACTIONS</span>
                </div>
                <div className="space-y-4">
                  {isAnalysing ? (
                    <div className="h-20 animate-pulse bg-primary/5 rounded-xl" />
                  ) : aiInsight ? aiInsight.advice.map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-primary text-sm mt-0.5">check_circle</span>
                      <div className="flex-grow space-y-1">
                        <p className="text-sm font-bold text-slate-700 dark:text-accent/80 leading-tight">{item}</p>
                        <div className="w-full h-[1px] bg-slate-100 dark:bg-white/5 mt-4" />
                      </div>
                    </div>
                  )) : (
                    <p className="text-xs font-bold text-slate-400 pl-4 border-l border-slate-200">Fetching actionable insights...</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Panel */}
        <div className="lg:col-span-4 space-y-10">
          <div className="relative h-[450px] rounded-[3rem] overflow-hidden border-2 border-blue-500/40 shadow-2xl group">
            <div ref={mapContainerRef} className="w-full h-full z-10" />

            <div className="absolute inset-0 bg-gradient-to-t from-darkBg/30 via-transparent to-transparent pointer-events-none z-20" />

            <div className="absolute top-6 right-6 z-30 flex flex-col gap-2">
              <button
                onClick={() => setIsMapExpanded(true)}
                className="size-12 rounded-2xl glass border border-white/40 bg-white/20 dark:bg-darkBg/60 text-slate-800 dark:text-white flex items-center justify-center hover:bg-primary hover:text-white transition-all active:scale-90 shadow-xl"
                title="Larger View"
              >
                <span className="material-symbols-outlined">zoom_out_map</span>
              </button>
              <button
                onClick={detectLocation}
                className="size-12 rounded-2xl glass border border-white/40 bg-white/20 dark:bg-darkBg/60 text-slate-800 dark:text-white flex items-center justify-center hover:bg-primary hover:text-white transition-all active:scale-90 shadow-xl"
                title="Current Location"
              >
                <span className="material-symbols-outlined">my_location</span>
              </button>
            </div>

            <div className="absolute top-6 left-6 z-30 pointer-events-none">
              <div className="bg-blue-500/90 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 shadow-lg">
                <p className="text-[8px] font-black text-white uppercase tracking-widest">TAP MAP TO SELECT AREA</p>
              </div>
            </div>

            <div className="absolute bottom-8 left-10 z-30 pointer-events-none bg-darkBg/40 backdrop-blur-md p-4 rounded-2xl border border-white/10">
              <div className="text-[9px] font-black uppercase tracking-[0.5em] text-glow mb-1">SATELLITE COORDINATES</div>
              <div className="text-lg font-display font-black text-white drop-shadow-lg tabular-nums">
                {coords.lat.toFixed(4)}N, {coords.lon.toFixed(4)}W
              </div>
            </div>
          </div>

          {weather && (
            <div className="glass dark:bg-[#0c1a15]/30 rounded-[3rem] p-10 border border-slate-200 dark:border-white/10 shadow-xl">
              <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.5em] mb-10">5-DAY OUTLOOK</h4>
              <div className="space-y-4">
                {weather.daily.time.slice(1, 6).map((time: string, i: number) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-white/5 last:border-none">
                    <div className="flex items-center gap-4">
                      <span className="material-symbols-outlined text-primary">
                        {getIconForCode(weather.daily.weathercode[i + 1])}
                      </span>
                      <span className="text-[11px] font-black text-slate-700 dark:text-white uppercase tracking-widest">
                        {new Date(time).toLocaleDateString(undefined, { weekday: 'long' })}
                      </span>
                    </div>
                    <div className="flex gap-4 font-black">
                      <span className="text-slate-800 dark:text-white">{Math.round(weather.daily.temperature_2m_max[i + 1])}°</span>
                      <span className="text-slate-400 opacity-60">{Math.round(weather.daily.temperature_2m_min[i + 1])}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expanded Map Modal */}
      {isMapExpanded && (
        <div className="fixed inset-0 z-[200] bg-[#081C15]/98 backdrop-blur-3xl p-6 md:p-12 animate-in fade-in zoom-in-95 duration-500 overflow-hidden">
          <div className="max-w-7xl mx-auto h-full flex flex-col space-y-8">
            <div className="flex justify-between items-center">
              <div className="space-y-2">
                <h3 className="text-5xl md:text-7xl font-display font-black text-white uppercase tracking-tighter">STRATEGIC MAPPING</h3>
                <p className="text-xs md:text-sm font-black text-primary uppercase tracking-[0.5em] opacity-80">Tap any point on the globe for hyper-local telemetry</p>
              </div>
              <button
                onClick={() => setIsMapExpanded(false)}
                className="size-16 md:size-20 rounded-3xl glass border border-white/20 text-white flex items-center justify-center hover:bg-red-500 transition-all active:scale-95 shadow-2xl"
              >
                <span className="material-symbols-outlined text-4xl">close</span>
              </button>
            </div>

            <div className="flex-grow rounded-[4rem] overflow-hidden border-4 border-blue-500/60 relative shadow-[0_0_100px_rgba(59,130,246,0.2)] bg-darkBg">
              <div ref={expandedMapContainerRef} className="w-full h-full z-10" />

              <div className="absolute bottom-12 left-12 z-20 bg-darkBg/90 backdrop-blur-xl p-10 rounded-[3rem] border-2 border-blue-500/30 shadow-2xl pointer-events-none min-w-[320px]">
                <div className="flex items-center gap-3 mb-4">
                  <span className="material-symbols-outlined text-blue-500 animate-pulse">radar</span>
                  <p className="text-[12px] font-black text-blue-400 uppercase tracking-[0.6em]">TARGET LOCK</p>
                </div>
                <p className="text-5xl font-display font-black text-white tabular-nums tracking-tighter leading-none mb-2">{coords.lat.toFixed(6)} N</p>
                <p className="text-5xl font-display font-black text-white tabular-nums tracking-tighter leading-none">{coords.lon.toFixed(6)} W</p>

                <div className="mt-8 pt-8 border-t border-white/10">
                  <div className="flex items-center gap-4">
                    <div className="size-2 bg-glow rounded-full animate-ping" />
                    <span className="text-[10px] font-black text-glow uppercase tracking-[0.3em]">TELEMETRY ACTIVE</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Weather;
