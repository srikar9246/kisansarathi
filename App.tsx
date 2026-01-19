import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Market from './components/Market';
import Assistant from './components/Assistant';
import Detection from './components/Detection';
import Weather from './components/Weather';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';

const App: React.FC = () => {
  const [isDark, setIsDark] = useState(false);
  const [view, setView] = useState('detection');
  const [language, setLanguage] = useState('English');

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [isDark]);

  const renderContent = () => {
    switch (view) {
      case 'detection': return <Detection language={language} />;
      case 'market': return <Market language={language} />;
      case 'assistant': return <Assistant language={language} />;
      case 'weather': return <Weather language={language} />;
      default: return <Detection language={language} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-700 bg-lightBg dark:bg-darkBg overflow-x-hidden relative">
      {/* Background Layer: Dynamic Images */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Dark Mode Background */}
        <div className={`absolute inset-0 transition-opacity duration-1000 ${isDark ? 'opacity-20' : 'opacity-0'}`}>
          <img 
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=2500" 
            className="w-full h-full object-cover scale-110 animate-pulse-slow grayscale brightness-50"
            alt="Dark Landscape"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-darkBg via-transparent to-darkBg" />
        </div>

        {/* Light Mode Background */}
        <div className={`absolute inset-0 transition-opacity duration-1000 ${!isDark ? 'opacity-10' : 'opacity-0'}`}>
          <img 
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=2500" 
            className="w-full h-full object-cover"
            alt="Light Landscape"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-lightBg via-transparent to-lightBg" />
        </div>

        {/* Technical Grid Overlay */}
        <div 
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]" 
          style={{ backgroundImage: `linear-gradient(to right, #2D6A4F 1px, transparent 1px), linear-gradient(to bottom, #2D6A4F 1px, transparent 1px)`, backgroundSize: '100px 100px' }} 
        />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header 
          isDark={isDark} 
          onToggleTheme={() => setIsDark(!isDark)} 
          currentView={view}
          onNavigate={(v) => setView(v)}
          language={language}
          onLanguageChange={setLanguage}
        />
        
        <main className="flex-grow pt-32 pb-20 max-w-7xl mx-auto w-full px-4 md:px-8">
          <div className="animate-in fade-in zoom-in-95 duration-500">
            {renderContent()}
          </div>
        </main>

        <Footer />
        <Chatbot />
      </div>
    </div>
  );
};

export default App;