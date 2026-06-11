import React from "react";
import { PlusCircle, ShieldCheck, HelpCircle } from "lucide-react";
import { User } from "../types";

interface HeroProps {
  currentUser: User | null;
  onPostItemClick: () => void;
  onExploreClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ currentUser, onPostItemClick, onExploreClick }) => {
  return (
    <div className="relative overflow-hidden mb-6 rounded-lg bg-slate-900 border border-slate-800 py-10 md:py-12 px-6 sm:px-8 shadow-md">
      {/* Dynamic Background Graphics */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none"></div>

      <div className="relative max-w-4xl mx-auto text-center">
        
        {/* Campus Verified Tag */}
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3 animate-fade-in text-[10px] font-bold">
          <ShieldCheck size={12} />
          100% Student-Only Classifieds Network
        </span>

        {/* Headings */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
          Campus Market Reimagined. <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-indigo-400 via-pink-400 to-indigo-300 bg-clip-text text-transparent">
            Buy, Sell & Exchange with Campus Peers
          </span>
        </h1>

        {/* Description */}
        <p className="mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed max-w-2xl mx-auto">
          Need a mattress for your hostel? Or looking to sell your scientific calculator and core engineering blueprints before graduation? Direct trades, zero fees, secured on-campus meeting spots.
        </p>

        {/* Action Controls */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onPostItemClick}
            className="flex items-center justify-center gap-1.5 w-full sm:w-auto px-5 py-2 rounded bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs shadow transition-all cursor-pointer"
            id="hero-post-button"
          >
            <PlusCircle size={15} />
            List Your Item Now
          </button>
          
          <button
            onClick={onExploreClick}
            className="flex items-center justify-center w-full sm:w-auto px-5 py-2 rounded bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs hover:bg-slate-750 hover:text-white transition-all cursor-pointer"
          >
            Explore Recent Decls
          </button>
        </div>

        {/* Interactive Stats Grid */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-slate-800">
          <div className="flex flex-col items-center">
            <span className="text-xl font-black text-white">450+</span>
            <span className="text-[10px] text-slate-500 font-black uppercase mt-1">Listed Products</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-xl font-black text-white">1.2K</span>
            <span className="text-[10px] text-slate-500 font-black uppercase mt-1">Students Registered</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-xl font-black text-emerald-400">99.8%</span>
            <span className="text-[10px] text-slate-500 font-black uppercase mt-1">Verified Emails</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-xl font-black text-white">Rs. 0</span>
            <span className="text-[10px] text-slate-500 font-black uppercase mt-1">Commission Charged</span>
          </div>
        </div>

      </div>
    </div>
  );
};
