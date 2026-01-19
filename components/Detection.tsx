
import React, { useState, useRef, useEffect } from 'react';
import { analyzePlantHealth } from '../services/geminiService';
import { translations } from '../translations';

interface DetectionProps {
  language: string;
}

interface DiagnosisResult {
  result: string;
  status: string;
  advice: string[];
  treatments: string[];
}

const Detection: React.FC<DetectionProps> = ({ language }) => {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const t = translations[language] || translations.English;

  useEffect(() => {
    if (isCameraOpen && !capturedImage) {
      const attachCamera = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
          });
          streamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
        } catch (err) {
          setError("Unable to access camera.");
          setIsCameraOpen(false);
        }
      };
      attachCamera();
    }
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    };
  }, [isCameraOpen, capturedImage]);

  const handleAction = () => {
    if (capturedImage) {
      setCapturedImage(null);
      setDiagnosis(null);
      setError(null);
    } else if (isCameraOpen) {
      takePhoto();
    } else {
      setError(null);
      setIsCameraOpen(true);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setCapturedImage(dataUrl);
        setIsCameraOpen(false);
        analyzeImage(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const takePhoto = () => {
    if (canvasRef.current && videoRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        setIsCameraOpen(false);
        if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
        analyzeImage(dataUrl);
      }
    }
  };

  const analyzeImage = async (dataUrl: string) => {
    setIsAnalyzing(true);
    setDiagnosis(null);
    try {
      const base64 = dataUrl.split(',')[1];
      const data = await analyzePlantHealth(base64, language);
      setDiagnosis(data);
    } catch (err) {
      setError("AI analysis failed.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <div className="size-14 rounded-2xl bg-primary text-accent flex items-center justify-center shadow-lg shadow-primary/20">
          <span className="material-symbols-outlined text-3xl">lens_blur</span>
        </div>
        <div>
          <h1 className="text-3xl font-display font-black text-slate-800 dark:text-white uppercase tracking-tight">{t.detection.title}</h1>
          <p className="text-sm font-bold text-secondary uppercase tracking-[0.2em]">{t.detection.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
        {/* Main Scanner Section */}
        <div className="relative aspect-square lg:aspect-video rounded-[3.5rem] overflow-hidden border-8 border-slate-100 dark:border-white/5 bg-[#0a1a15] shadow-2xl group flex flex-col justify-end">
          {!isCameraOpen && !capturedImage && (
            <div className="absolute inset-0 opacity-10" 
                 style={{ backgroundImage: `radial-gradient(circle at center, #2D6A4F 1px, transparent 1px)`, backgroundSize: '32px 32px' }} />
          )}

          {isCameraOpen && <video ref={videoRef} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover" />}
          {capturedImage && <img src={capturedImage} className="absolute inset-0 w-full h-full object-cover" alt="Captured" />}

          {(isCameraOpen || isAnalyzing) && (
            <div className="absolute inset-0 pointer-events-none z-10">
              <div className="absolute top-0 left-0 w-full h-0.5 bg-glow shadow-[0_0_15px_#95D5B2] animate-[scan_3s_linear_infinite]" />
            </div>
          )}

          <div className="relative z-20 p-8 space-y-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col items-center w-full">
            {!isCameraOpen && !capturedImage && !isAnalyzing && (
              <div className="flex flex-col items-center gap-2 mb-4 animate-in zoom-in duration-500">
                  <span className="material-symbols-outlined text-white/30 text-6xl">linked_camera</span>
                  <p className="text-white/40 font-black uppercase tracking-[0.4em] text-[10px]">{t.detection.placeholder}</p>
              </div>
            )}

            <div className="w-full flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={handleAction}
                  className="flex-1 bg-gradient-to-r from-slate-200 to-slate-400 dark:from-white/60 dark:to-white/40 backdrop-blur-xl hover:from-white hover:to-white text-[#081C15] h-14 rounded-[1.8rem] font-black uppercase text-[10px] tracking-[0.3em] shadow-xl flex items-center justify-center gap-4 transition-all"
                >
                  <span className="material-symbols-outlined text-xl">
                    {capturedImage ? 'restart_alt' : (isCameraOpen ? 'photo_camera' : 'sensors')}
                  </span>
                  {capturedImage ? t.common.reset : (isCameraOpen ? t.common.capture : t.common.activate)}
                </button>

                {!capturedImage && !isCameraOpen && (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 glass border border-white/20 text-white h-14 rounded-[1.8rem] font-black uppercase text-[10px] tracking-[0.3em] shadow-xl flex items-center justify-center gap-4 transition-all hover:bg-white/10"
                  >
                    <span className="material-symbols-outlined text-xl">upload_file</span>
                    {t.common.upload}
                  </button>
                )}
            </div>
          </div>
        </div>

        {/* Diagnosis Result Panel */}
        <div className="space-y-6">
          {isAnalyzing && (
            <div className="glass dark:bg-white/5 rounded-[3rem] p-12 flex flex-col items-center justify-center text-center space-y-6 animate-pulse">
               <div className="size-16 rounded-full border-4 border-primary border-t-transparent animate-spin" />
               <div>
                  <h3 className="text-xl font-display font-black text-slate-800 dark:text-white uppercase tracking-widest">{t.detection.analyzing}</h3>
                  <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mt-2">Connecting to AI Doctor...</p>
               </div>
            </div>
          )}

          {error && (
            <div className="glass bg-red-500/10 border-red-500/20 rounded-[3rem] p-8 flex items-center gap-4 text-red-500">
               <span className="material-symbols-outlined text-4xl">warning</span>
               <p className="font-bold">{error}</p>
            </div>
          )}

          {diagnosis && (
            <div className="animate-in slide-in-from-right-4 duration-700 space-y-6">
              {/* Disease Summary Card */}
              <div className="glass dark:bg-[#0c1a15]/40 rounded-[3rem] p-8 border border-slate-200 dark:border-white/10 shadow-2xl space-y-6">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 dark:text-accent/40 uppercase tracking-widest">Detection Result</p>
                    <h2 className="text-3xl font-display font-black text-slate-800 dark:text-white uppercase">{diagnosis.result}</h2>
                  </div>
                  <div className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest ${diagnosis.status.toLowerCase().includes('optimal') ? 'bg-primary text-white' : 'bg-red-500 text-white shadow-lg shadow-red-500/20'}`}>
                    {diagnosis.status === 'Optimal' ? t.detection.statusOptimal : t.detection.statusAction}
                  </div>
                </div>
              </div>

              {/* Advice List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass dark:bg-primary/5 rounded-[2.5rem] p-8 border border-primary/20 space-y-6">
                  <div className="flex items-center gap-3 text-primary">
                    <span className="material-symbols-outlined font-bold">check_circle</span>
                    <h3 className="text-[11px] font-black uppercase tracking-widest">What to do</h3>
                  </div>
                  <ul className="space-y-4">
                    {diagnosis.advice.map((item, i) => (
                      <li key={i} className="text-sm font-bold text-slate-700 dark:text-accent/80 leading-relaxed pl-4 border-l-2 border-primary/20 italic">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="glass dark:bg-amber-500/5 rounded-[2.5rem] p-8 border border-amber-500/20 space-y-6">
                  <div className="flex items-center gap-3 text-amber-500">
                    <span className="material-symbols-outlined font-bold">medication</span>
                    <h3 className="text-[11px] font-black uppercase tracking-widest">Suggested Items</h3>
                  </div>
                  <ul className="space-y-4">
                    {diagnosis.treatments.map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm font-bold text-slate-700 dark:text-accent/80">
                        <span className="size-2 bg-amber-500 rounded-full shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {!diagnosis && !isAnalyzing && !error && (
            <div className="glass dark:bg-white/5 rounded-[3rem] p-16 h-full min-h-[400px] flex flex-col items-center justify-center text-center space-y-6 opacity-30 border-dashed border-2 border-primary/20">
               <span className="material-symbols-outlined text-[80px] text-primary">psychology_alt</span>
               <div>
                  <h3 className="text-2xl font-display font-black uppercase tracking-[0.2em]">Doctor AI Offline</h3>
                  <p className="text-xs font-black uppercase tracking-widest mt-2">Please upload a photo of the plant leaf</p>
               </div>
            </div>
          )}
        </div>
      </div>
      
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept="image/*" 
        className="hidden" 
      />
      <canvas ref={canvasRef} className="hidden" />
      <style>{`
        @keyframes scan { 
          0% { transform: translateY(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(100%); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default Detection;
