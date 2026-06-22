import React from 'react';
import { motion } from 'motion/react';
import { Compass, Shield, Activity } from 'lucide-react';

interface LearnMoreModalProps {
  onClose: () => void;
}

export default function LearnMoreModal({ onClose }: LearnMoreModalProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 shadow-3xl"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 15 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 15 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col"
      >
        <div className="p-5 bg-slate-950 border-b border-slate-800 flex justify-between items-center text-white font-sans">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-blue-400" />
            <span className="font-bold text-sm tracking-tight">The Evacuation Hydrology Manual</span>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition text-xs font-mono border border-slate-800 bg-slate-900 rounded px-2 py-1"
          >
            [CLOSE]
          </button>
        </div>

        <div className="p-6 text-xs text-slate-300 flex flex-col gap-5 max-h-[70vh] overflow-y-auto leading-relaxed font-sans">
          <div>
            <h4 className="font-bold text-slate-100 flex items-center gap-1.5 mb-2.5 text-xs text-blue-400 uppercase tracking-widest font-mono">
              <Shield className="w-4 h-4 shrink-0" /> GO-BAG CRITERIA
            </h4>
            <ul className="list-disc pl-5 flex flex-col gap-2.5">
              <li>
                <b className="text-slate-200">Weight limits matter:</b> Maintaining a bag weight <b className="text-emerald-400">below 6.0 kg</b> protects physical endurance. Heavily overloaded packs lead to fatigue, loss of balance in moving water, and critical physical strains under stress.
              </li>
              <li>
                <b className="text-slate-200">Avoid absorbing materials:</b> Teddy bears, thick paper books, and spare heavy garments are highly absorbent. Splashes of dirty floodwater soak them, instantly overloading your carrying capacity.
              </li>
              <li>
                <b className="text-slate-200">Electronic systems:</b> Do not waste precious minutes saving computers, gaming consoles, or heavy appliances. These delicate grids fail immediately once submerged and occupy valuable backpack volume that should hold water or first-aid materials.
              </li>
            </ul>
          </div>

          <hr className="border-slate-800" />

          <div>
            <h4 className="font-bold text-slate-100 flex items-center gap-1.5 mb-2 text-xs text-blue-400 uppercase tracking-widest font-mono">
              <Activity className="w-4 h-4 shrink-0" /> WHY ESSENTIAL SUPPLIES SAVE LIVES
            </h4>
            <p className="mb-3 text-slate-400">
              During rapid flooding events, basic municipal grids are compromised:
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-2.5">
              <li>
                <b className="text-slate-200">Drinking water failure:</b> Contaminated floods pollute drinking water pipelines. Carrying secure pure bottles is a direct physical lifeline.
              </li>
              <li>
                <b className="text-slate-200">Documentation deeds:</b> Proof of identity and medical files are requested to access temporary shelters, process swift relief funds, and file insurance payouts.
              </li>
              <li>
                <b className="text-slate-200">High-frequency sounding:</b> Rescue crews search block-by-block. Acoustic whistle waves pierce howling storms, helping rescuers pinpoint you without straining your voice.
              </li>
            </ul>
          </div>
        </div>

        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end font-sans">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-550 text-white font-bold rounded-xl text-xs transition"
          >
            I Understand
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
