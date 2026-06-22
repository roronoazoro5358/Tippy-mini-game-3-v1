import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle, XCircle, Award, AlertTriangle } from 'lucide-react';
import { Item } from '../types';

interface OutcomeModalProps {
  gameStatus: 'welcome' | 'playing' | 'evacuated' | 'trapped';
  packedIds: string[];
  items: Item[];
  floodLevel: number;
  onRestart: () => void;
  onOpenManual: () => void;
}

export default function OutcomeModal({
  gameStatus,
  packedIds,
  items,
  floodLevel,
  onRestart,
  onOpenManual
}: OutcomeModalProps) {
  if (gameStatus === 'welcome' || gameStatus === 'playing') return null;

  const isWin = gameStatus === 'evacuated';
  const essentialCount = packedIds.filter(id => {
    const item = items.find(it => it.id === id);
    return item?.isEssential;
  }).length;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-40 flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 30 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl my-8 flex flex-col font-sans"
      >
        {/* BANNER STATUS */}
        <div className={`p-6 text-center text-white flex flex-col items-center justify-center gap-2 ${
          isWin ? 'bg-gradient-to-b from-emerald-950/80 to-slate-900 border-b border-emerald-500/20' : 'bg-gradient-to-b from-red-950/80 to-slate-900 border-b border-red-500/20'
        }`}>
          {isWin ? (
            <div className="bg-emerald-500/20 text-emerald-400 p-3.5 rounded-full border border-emerald-500/30 mb-1 animate-pulse">
              <CheckCircle className="w-8 h-8" />
            </div>
          ) : (
            <div className="bg-red-500/20 text-red-400 p-3.5 rounded-full border border-red-500/30 mb-1 animate-bounce">
              <XCircle className="w-8 h-8" />
            </div>
          )}

          <h2 className="text-2xl font-extrabold tracking-tight">
            {isWin ? 'Successful Evacuation!' : 'Trapped by Raging Waters!'}
          </h2>
          <p className="text-slate-300 text-xs max-w-md leading-relaxed mx-auto">
            {isWin 
              ? 'You successfully navigated the rising water levels, made your way to the Corridor, and boarded the rescue vessel in time!'
              : 'The house is fully submerged under deep, toxic floodwaters (100% capacity). Escape routes are locked.'
            }
          </p>

          {isWin && (
            <div className="mt-4 flex items-center gap-2.5 bg-slate-950/80 px-4 py-2 border border-slate-800 rounded-xl">
              <Award className="w-4 h-4 text-amber-400" />
              <div className="text-xs font-mono font-extrabold text-amber-300 uppercase tracking-wide">
                Survival Grade: {essentialCount >= 3 ? '🥇 Master Hydrologist' : essentialCount >= 2 ? '🥈 Intermediate Guard' : '🥉 Basic Evacuee'}
              </div>
            </div>
          )}
        </div>

        {/* DETAILS SCROLL CONTAINER */}
        <div className="p-6 overflow-y-auto max-h-[50vh] flex flex-col gap-5">
          {/* Metrics Column */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <div className="text-[9px] text-slate-400 uppercase tracking-wider font-mono mb-0.5">Essential Packs</div>
              <div className="text-lg font-black text-emerald-400">{essentialCount} / 4</div>
            </div>
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <div className="text-[9px] text-slate-400 uppercase tracking-wider font-mono mb-0.5">Bag Cargo</div>
              <div className="text-lg font-black text-slate-100">{packedIds.length} Items</div>
            </div>
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <div className="text-[9px] text-slate-400 uppercase tracking-wider font-mono mb-0.5">Inundation Level</div>
              <div className="text-lg font-black text-blue-400">{floodLevel}% high</div>
            </div>
          </div>

          {/* ITEM-BY-ITEM FEEDBACK CRITIQUE */}
          <div className="flex flex-col gap-3">
            <h4 className="text-slate-300 font-bold text-xs uppercase tracking-wider font-mono">SUPPLY CHOICE CRITIQUE</h4>
            
            <div className="flex flex-col gap-2">
              {items.map(it => {
                const packed = packedIds.includes(it.id);
                return (
                  <div key={it.id} className={`p-4 rounded-xl border text-xs gap-1.5 flex flex-col ${
                    packed 
                      ? 'bg-slate-950/80 border-slate-800' 
                      : 'bg-slate-950/30 border-slate-900/50 opacity-60'
                  }`}>
                    <div className="flex justify-between items-center gap-4">
                      <span className="font-bold text-slate-200 flex items-center gap-1.5">
                        <span 
                          className="w-2.5 h-2.5 rounded-full" 
                          style={{ backgroundColor: it.color }} 
                        />
                        {it.name}
                      </span>
                      <span className="flex items-center gap-1.5 font-mono text-[10px]">
                        {packed ? (
                          <span className="text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 rounded-full font-bold">✓ Packed</span>
                        ) : (
                          <span className="text-slate-500 border border-slate-800 bg-slate-900 px-2 py-0.5 rounded-full">∅ Ignored</span>
                        )}
                        <span className="text-slate-400">{it.weight} kg</span>
                      </span>
                    </div>
                    
                    <p className="text-slate-300 leading-relaxed text-xs">
                      <b className="text-slate-400">{it.isEssential ? 'Critical Lifeline Fact: ' : 'Avoid Overload Fact: '}</b> {it.whyEssential}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CLIMATE SCIENCE LESSON */}
          <div className="bg-blue-950/30 border border-blue-500/20 p-4 rounded-xl text-xs gap-2 flex flex-col text-slate-300 leading-relaxed">
            <b className="text-blue-400 font-bold uppercase tracking-wider font-mono flex items-center gap-1">
              🌎 CLIMATE CONTEXT STUDY:
            </b>
            <p>
              Global temperatures increase atmospheric moisture capacity by roughly <b>7% for each 1°C of warming</b>. This fuels massive cloudbursts, severe flash storms, and storm surges. Under active inundation, being prepared with a streamlined, ready To-Go-Bag below <b>6.0 kg</b> is an absolute difference-maker in civilian evacuation safety.
            </p>
          </div>
        </div>

        {/* BOTTOM ACTION BUTTONS */}
        <div className="p-5 bg-slate-950 border-t border-slate-800 flex justify-between items-center">
          <button
            onClick={onOpenManual}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold rounded-xl transition text-xs border border-slate-800"
          >
            Read Hydrology Manual
          </button>
          
          <button
            onClick={onRestart}
            className={`px-6 py-2.5 text-white font-bold rounded-xl text-xs transition shadow-lg ${
              isWin ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/30' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/30'
            }`}
          >
            Restart Evacuation Challenge
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
