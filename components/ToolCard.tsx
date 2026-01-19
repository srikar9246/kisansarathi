
import React from 'react';
import { AgriTool } from '../types';

interface ToolCardProps {
  tool: AgriTool;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool }) => {
  return (
    <div className="glass group p-6 rounded-3xl border border-primary/10 hover:border-primary/40 transition-all cursor-pointer">
      <div className={`size-14 rounded-2xl bg-gradient-to-br ${tool.color} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
        <span className="material-symbols-outlined text-3xl">{tool.icon}</span>
      </div>
      <h3 className="text-xl font-bold font-display text-slate-800 dark:text-accent mb-2">{tool.name}</h3>
      <p className="text-slate-500 dark:text-accent/60 text-sm leading-relaxed">{tool.description}</p>
    </div>
  );
};

export default ToolCard;
