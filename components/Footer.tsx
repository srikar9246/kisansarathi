
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="relative z-10 py-12 px-6 bg-transparent border-t border-primary/10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-lg bg-primary/20 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined">agriculture</span>
          </div>
          <span className="font-display font-bold text-lg text-primary dark:text-accent">Kisan Sarathi</span>
        </div>

        <div className="text-center md:text-right">
           {/* Copyright notice removed per user request */}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
