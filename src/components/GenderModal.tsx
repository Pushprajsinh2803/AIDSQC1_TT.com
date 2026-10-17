import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Sparkles, X, Heart, Shield } from 'lucide-react';
import { GenderMode } from '../types';

interface GenderModalProps {
  isOpen: boolean;
  currentMode: GenderMode;
  onSelectMode: (mode: GenderMode) => void;
  onClose?: () => void;
  isFirstTime?: boolean;
}

export const GenderModal: React.FC<GenderModalProps> = ({
  isOpen,
  currentMode,
  onSelectMode,
  onClose,
  isFirstTime = false,
}) => {
  const [selected, setSelected] = useState<GenderMode>(currentMode);

  if (!isOpen) return null;

  const handleConfirm = () => {
    onSelectMode(selected);
    if (onClose) onClose();
  };

  return (
    <AnimatePresence>
      <div
        id="gender-modal-backdrop"
        className="fixed inset-0 bg-slate-950/60 dark:bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
      >
        <motion.div
          id="gender-modal-content"
          initial={{ opacity: 0, scale: 0.92, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-8 max-w-lg w-full shadow-2xl relative overflow-hidden"
        >
          {/* Ambient Glow in Background */}
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-rose-500/10 dark:bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Close button if not first-time mandatory choice */}
          {!isFirstTime && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          )}

          {/* Modal Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold uppercase tracking-wider mb-2.5">
              <Sparkles size={13} className="text-amber-500" />
              <span>Personalize Your Experience</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Choose Your Theme
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm mx-auto">
              Select between Thunder and Sakura. You can switch between them anytime with one tap from the top bar!
            </p>
          </div>

          {/* Two Interactive Selection Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-6">
            {/* Card 1: Thunder Theme */}
            <button
              type="button"
              id="select-theme-thunder"
              onClick={() => setSelected('male')}
              className={`text-left p-4 sm:p-5 rounded-2xl sm:rounded-3xl border-2 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                selected === 'male'
                  ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-500/30 shadow-md shadow-indigo-500/10'
                  : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {selected === 'male' && (
                <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <Check size={12} strokeWidth={3} />
                </div>
              )}

              <div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/60 flex items-center justify-center text-2xl mb-3 shadow-2xs">
                  ⚡
                </div>
                <div className="flex items-center gap-1.5 mb-1">
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Thunder
                  </h3>
                  <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center gap-0.5">
                    ⚡ Theme
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                  Bold high-energy look with electric indigo, cyan accents, and cool slate tones.
                </p>
              </div>

              {/* Swatches */}
              <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                <span className="w-3 h-3 rounded-full bg-[#4f46e5] ring-1 ring-white dark:ring-slate-900" title="Indigo" />
                <span className="w-3 h-3 rounded-full bg-[#38bdf8] ring-1 ring-white dark:ring-slate-900" title="Cyan" />
                <span className="w-3 h-3 rounded-full bg-[#334155] ring-1 ring-white dark:ring-slate-900" title="Slate" />
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 ml-1">Electric Tech</span>
              </div>
            </button>

            {/* Card 2: Sakura Theme */}
            <button
              type="button"
              id="select-theme-sakura"
              onClick={() => setSelected('female')}
              className={`text-left p-4 sm:p-5 rounded-2xl sm:rounded-3xl border-2 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                selected === 'female'
                  ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 ring-2 ring-rose-500/30 shadow-md shadow-rose-500/10'
                  : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {selected === 'female' && (
                <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-xs">
                  <Check size={12} strokeWidth={3} />
                </div>
              )}

              <div>
                <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/60 flex items-center justify-center text-2xl mb-3 shadow-2xs">
                  🌸
                </div>
                <div className="flex items-center gap-1.5 mb-1">
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Sakura
                  </h3>
                  <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 flex items-center gap-0.5">
                    🌸 Theme
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                  Fresh & elegant aesthetic with lovely sakura rose hues, soft blush glow, and chic pastel accents.
                </p>
              </div>

              {/* Swatches */}
              <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                <span className="w-3 h-3 rounded-full bg-[#e11d6e] ring-1 ring-white dark:ring-slate-900" title="Rose" />
                <span className="w-3 h-3 rounded-full bg-[#f472b6] ring-1 ring-white dark:ring-slate-900" title="Pink" />
                <span className="w-3 h-3 rounded-full bg-[#c084fc] ring-1 ring-white dark:ring-slate-900" title="Lavender" />
                <span className="text-[10px] font-bold text-rose-500 ml-1">Sakura & Blush</span>
              </div>
            </button>
          </div>

          {/* Confirm Button */}
          <button
            type="button"
            id="confirm-theme-selection-btn"
            onClick={handleConfirm}
            className={`w-full py-3.5 px-4 rounded-2xl font-black text-sm text-white transition-all shadow-md active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 ${
              selected === 'female'
                ? 'bg-linear-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 shadow-rose-500/25'
                : 'bg-linear-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 shadow-indigo-600/25'
            }`}
          >
            <span>Confirm Theme & Enter</span>
            <span>→</span>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
