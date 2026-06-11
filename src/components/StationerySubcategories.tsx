import React from "react";
import { PenTool, Notebook, ShieldAlert, Edit3, Heart, Box, Sparkles, FolderPlus } from "lucide-react";

interface StationerySubcategoriesProps {
  onSelectSubcategory: (sub: string) => void;
  activeSubcategory: string;
}

const SUBCATEGORIES_TREE = [
  {
    groupName: "Writing Supplies",
    icon: Edit3,
    items: ["Pens", "Pencils", "Erasers", "Highlighters", "Markers"]
  },
  {
    groupName: "Notebooks",
    icon: Notebook,
    items: ["Long Books", "Spiral Books", "Practical Records", "Lab Records"]
  },
  {
    groupName: "Engineering Tools",
    icon: PenTool,
    items: ["Geometry Box", "Scientific Calculator", "Scale", "Compass"]
  },
  {
    groupName: "Art Supplies",
    icon: FolderPlus,
    items: ["Sketch Pens", "Water Colors", "Paint Brushes", "Crayons"]
  },
  {
    groupName: "Office Supplies",
    icon: Box,
    items: ["Files", "Folders", "Staplers", "Paper Clips"]
  }
];

export const StationerySubcategories: React.FC<StationerySubcategoriesProps> = ({
  onSelectSubcategory,
  activeSubcategory
}) => {
  return (
    <div className="w-full bg-indigo-50/15 dark:bg-slate-900 border border-indigo-500/10 dark:border-slate-800 rounded-lg p-3.5 space-y-3 shadow-inner my-3 animate-fade-in" id="stationery-subcategories-drawer">
      
      {/* Intro info panel */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-1.5 text-indigo-900 dark:text-indigo-400">
          <PenTool size={14} className="animate-spin-slow text-amber-500" />
          <h4 className="text-xs font-black uppercase tracking-wider leading-none">
            Stationery & Drafting Subcategories
          </h4>
        </div>
        <span className="text-[9px] font-mono font-bold bg-indigo-500/10 px-1.5 py-0.5 rounded text-indigo-700 dark:text-indigo-305">
          Engineering drafting tools active
        </span>
      </div>

      {/* Row map of categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
        {SUBCATEGORIES_TREE.map((group) => {
          const GroupIcon = group.icon;
          return (
            <div key={group.groupName} className="p-2.5 rounded-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 space-y-1.5 flex flex-col justify-start">
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-1">
                <GroupIcon size={12} className="text-slate-400" />
                <span className="text-[10px] font-black uppercase tracking-wider">{group.groupName}</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {group.items.map((it) => {
                  const isSelected = activeSubcategory === it;
                  return (
                    <button
                      key={it}
                      onClick={() => onSelectSubcategory(isSelected ? "" : it)}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold transition-all border shrink-0 cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600 text-white border-indigo-650"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-500 hover:text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      {activeSubcategory === it ? "✓ " : ""} {it}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {activeSubcategory && (
        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
          <span>Active Subcategory Filter:</span>
          <span className="bg-indigo-500/10 px-2 py-0.5 rounded font-black text-indigo-605 dark:text-indigo-305 uppercase">{activeSubcategory}</span>
          <button 
            onClick={() => onSelectSubcategory("")} 
            className="text-rose-500 hover:underline hover:text-rose-600 font-black cursor-pointer text-[9px] uppercase"
          >
            [Clear Filter]
          </button>
        </div>
      )}

    </div>
  );
};
