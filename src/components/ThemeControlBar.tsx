import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Play, Pause, Sparkles, Sun, Moon, RefreshCw, Layers } from 'lucide-react';
import { motion } from 'motion/react';

export default function ThemeControlBar() {
  const {
    activeModelId,
    setActiveModelId,
    isLightMode,
    setIsLightMode,
    isAutoCycle,
    setIsAutoCycle,
    currentModel,
    modelsList,
    cycleTimeRemaining
  } = useTheme();

  const { language } = useLanguage();

  return (
    <div className="w-full bg-brand-charcoal/80 border-b border-brand-gold/15 py-3.5 px-4 backdrop-blur-md sticky top-[72px] z-50 text-xs font-sans">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Active Timer Indicator & Autoplay Toggle */}
        <div className="flex items-center gap-3.5">
          <button
            onClick={() => setIsAutoCycle(!isAutoCycle)}
            className={`p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center border ${
              isAutoCycle 
                ? 'bg-brand-gold text-brand-dark border-brand-gold' 
                : 'bg-brand-dark/40 border-brand-gold/20 text-brand-gold'
            }`}
            title={isAutoCycle ? "Pause Auto-rotation" : "Play Auto-rotation"}
          >
            {isAutoCycle ? <Pause size={13} className="animate-pulse" /> : <Play size={13} />}
          </button>

          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="font-bold tracking-wide uppercase text-brand-gold text-[10px] font-mono">
                {language === 'fr' ? "Régie d'Atmosphère" : "Atmosphere Director"}
              </span>
              {isAutoCycle && (
                <div className="w-20 h-[3px] bg-brand-dark/50 rounded-full overflow-hidden inline-block align-middle">
                  <div 
                    className="h-full bg-brand-gold transition-all duration-100"
                    style={{ width: `${cycleTimeRemaining}%` }}
                  />
                </div>
              )}
            </div>
            <p className="text-[10px] text-brand-beige/55 font-mono">
              {isAutoCycle 
                ? (language === 'fr' 
                    ? `Auto-cycle actif (changement dans ${Math.ceil((cycleTimeRemaining / 100) * 12)}s)` 
                    : `Dynamic cycling (changes in ${Math.ceil((cycleTimeRemaining / 100) * 12)}s)`)
                : (language === 'fr' ? "Cycle d'atmosphère gelé" : "Rotation paused")}
            </p>
          </div>
        </div>

        {/* 5 Models Toggle Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap justify-center">
          {modelsList.map((model) => {
            const isSelected = activeModelId === model.id;
            return (
              <button
                key={model.id}
                onClick={() => {
                  setActiveModelId(model.id);
                  setIsAutoCycle(false); // Stop cycle on user manual override
                }}
                className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider font-mono transition-all border cursor-pointer ${
                  isSelected
                    ? 'bg-brand-gold text-brand-dark border-brand-gold shadow-md scale-105'
                    : 'bg-brand-dark/40 border-brand-gold/10 hover:border-brand-gold/25 text-[#F5E6C8]/65'
                }`}
              >
                <span className="opacity-70 mr-1">#{model.id}</span>
                {language === 'fr' ? model.colorNameFr : model.colorNameEn}
              </button>
            );
          })}
        </div>

        {/* Light / Dark Mode & Status Badge */}
        <div className="flex items-center gap-3.5">
          {/* Active Model Name Indicator */}
          <div className="hidden lg:flex items-center gap-1.5 bg-brand-dark/50 px-3 py-1.5 rounded-xl border border-brand-gold/10 font-mono text-[9px] uppercase tracking-wider text-brand-gold">
            <Sparkles size={11} className="shrink-0" />
            <span>{language === 'fr' ? currentModel.nameFr : currentModel.nameEn}</span>
          </div>

          {/* Mode switch */}
          <div className="flex items-center bg-brand-dark/50 p-1 rounded-xl border border-brand-gold/10">
            <button
              onClick={() => setIsLightMode(true)}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                isLightMode 
                  ? 'bg-brand-gold text-brand-dark font-medium' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
              title="Mode Clair / Light"
            >
              <Sun size={13} />
            </button>
            <button
              onClick={() => setIsLightMode(false)}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                !isLightMode 
                  ? 'bg-brand-gold text-brand-dark font-medium' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
              title="Mode Sombre-Clair / Soft Dark"
            >
              <Moon size={13} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
