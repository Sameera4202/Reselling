import React from "react";
import { ArrowLeftRight, X, Heart, Eye, MapPin, ZoomIn, ShoppingBag } from "lucide-react";
import { Product } from "../types";

interface ProductCompareProps {
  compareList: Product[];
  onRemoveFromCompare: (id: string) => void;
  onClearCompare: () => void;
  onSelectProduct: (id: string) => void;
  onToggleWishlist: (id: string) => void;
  wishlistIds: string[];
}

export const ProductCompare: React.FC<ProductCompareProps> = ({
  compareList,
  onRemoveFromCompare,
  onClearCompare,
  onSelectProduct,
  onToggleWishlist,
  wishlistIds
}) => {
  if (compareList.length === 0) return null;

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805 rounded-xl shadow-md p-5 space-y-4 animate-fade-in my-6" id="product-comparison-system-board">
      
      {/* Header bar banner */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded bg-indigo-650 text-white flex items-center justify-center">
            <ArrowLeftRight size={14} />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase text-slate-800 dark:text-slate-100 tracking-wider">
              Smart Student Product Comparator
            </h3>
            <span className="text-[10px] text-slate-400 font-mono tracking-tight block">AMAZON & OLX ECOSYSTEM MATRIX</span>
          </div>
        </div>

        <button 
          onClick={onClearCompare}
          className="text-[10px] font-black uppercase text-slate-400 hover:text-slate-650 dark:hover:text-slate-100 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded cursor-pointer transition-all bg-slate-50 dark:bg-slate-950"
        >
          Clear All ({compareList.length})
        </button>
      </div>

      {compareList.length === 1 ? (
        <div className="p-8 text-center text-slate-400 text-xs border border-dashed rounded-lg space-y-1">
          <p className="font-extrabold text-slate-700 dark:text-slate-300">Compare Matrix is waiting for items!</p>
          <p className="text-[10px]">Add at least one more campus listing from the grid cards below to see specs side-by-side!</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-850">
          <table className="w-full border-collapse text-left text-xs text-slate-700 dark:text-slate-300">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                <th className="p-3 font-extrabold max-w-[120px] uppercase text-[9px] text-slate-550 border-r border-slate-200 dark:border-slate-800">CAMPUS SPECS</th>
                {compareList.map((p) => (
                  <th key={p.id} className="p-3 min-w-[200px] font-medium border-r last:border-r-0 border-slate-200 dark:border-slate-805">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <img 
                          src={p.images[0]} 
                          alt={p.name} 
                          className="w-12 h-12 rounded object-cover border"
                        />
                        <div className="min-w-0">
                          <p onClick={() => onSelectProduct(p.id)} className="font-black text-slate-800 dark:text-white truncate cursor-pointer hover:underline">{p.name}</p>
                          <p className="text-xs font-black text-indigo-600 dark:text-indigo-400 mt-0.5">Rs. {p.price.toLocaleString()}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => onRemoveFromCompare(p.id)}
                        className="p-1 rounded bg-slate-105 hover:bg-rose-50 dark:bg-slate-805 dark:hover:bg-rose-955/20 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Remove"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Category */}
              <tr className="border-b border-slate-100 dark:border-slate-850 hover:bg-slate-50/50">
                <td className="p-3 font-black bg-slate-50/60 dark:bg-slate-950/20 max-w-[120px] uppercase text-[9px] text-slate-400 border-r border-slate-250 dark:border-slate-800">Category</td>
                {compareList.map((p) => (
                  <td key={p.id} className="p-3 border-r last:border-r-0 border-slate-200 dark:border-slate-805">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] uppercase font-bold text-slate-600 dark:text-slate-350">{p.category}</span>
                  </td>
                ))}
              </tr>

              {/* Condition */}
              <tr className="border-b border-slate-100 dark:border-slate-850 hover:bg-slate-50/50">
                <td className="p-3 font-black bg-slate-50/60 dark:bg-slate-950/20 max-w-[120px] uppercase text-[9px] text-slate-400 border-r border-slate-250 dark:border-slate-800">Condition</td>
                {compareList.map((p) => {
                  const isNew = p.condition === "NEW";
                  return (
                    <td key={p.id} className="p-3 border-r last:border-r-0 border-slate-200 dark:border-slate-805 font-bold">
                      <span className={`px-2 py-0.5 rounded text-[10px] border tracking-wide uppercase ${
                        isNew ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        : p.condition === "LIKE_NEW" ? "bg-cyan-500/10 text-cyan-600 border-cyan-500/20"
                        : "bg-indigo-500/10 text-indigo-600 border-indigo-500/20"
                      }`}>
                        {p.condition.replace("_", " ")}
                      </span>
                    </td>
                  );
                })}
              </tr>

              {/* Views & Popularity */}
              <tr className="border-b border-slate-100 dark:border-slate-850 hover:bg-slate-50/50">
                <td className="p-3 font-black bg-slate-50/60 dark:bg-slate-950/20 max-w-[120px] uppercase text-[9px] text-slate-400 border-r border-slate-250 dark:border-slate-800">Popularity</td>
                {compareList.map((p) => (
                  <td key={p.id} className="p-3 border-r last:border-r-0 border-slate-200 dark:border-slate-850">
                    <span className="flex items-center gap-1.5 font-mono">
                      <Eye size={12} className="text-slate-400" /> {p.views} views / {p.likes} likes
                    </span>
                  </td>
                ))}
              </tr>

              {/* College Location */}
              <tr className="border-b border-slate-100 dark:border-slate-850 hover:bg-slate-50/50">
                <td className="p-3 font-black bg-slate-50/60 dark:bg-slate-950/20 max-w-[120px] uppercase text-[9px] text-slate-400 border-r border-slate-250 dark:border-slate-800">Pickup Spot</td>
                {compareList.map((p) => (
                  <td key={p.id} className="p-3 border-r last:border-r-0 border-slate-200 dark:border-slate-850 font-medium">
                    <span className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-350">
                      <MapPin size={11} className="text-indigo-550 shrink-0" />
                      {p.category === "Electronics" ? "CSE Lab Block" : p.category === "Books" ? "Central Library" : "Mega Hostel Block"}
                    </span>
                  </td>
                ))}
              </tr>

              {/* Seller Name */}
              <tr className="border-b border-slate-100 dark:border-slate-850 hover:bg-slate-50/50">
                <td className="p-3 font-black bg-slate-50/60 dark:bg-slate-950/20 max-w-[120px] uppercase text-[9px] text-slate-400 border-r border-slate-250 dark:border-slate-800">Seller</td>
                {compareList.map((p) => (
                  <td key={p.id} className="p-3 border-r last:border-r-0 border-slate-200 dark:border-slate-850">
                    <div className="flex items-center gap-1.5">
                      <img src={p.sellerAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=110&auto=format&fit=crop&q=80"} alt="Seller" className="w-5 h-5 rounded-full object-cover" />
                      <span className="font-bold">{p.sellerName}</span>
                    </div>
                  </td>
                ))}
              </tr>

              {/* Description summary */}
              <tr className="border-b border-slate-100 dark:border-slate-850 hover:bg-slate-50/50">
                <td className="p-3 font-black bg-slate-50/60 dark:bg-slate-950/20 max-w-[120px] uppercase text-[9px] text-slate-400 border-r border-slate-250 dark:border-slate-800">Summary Details</td>
                {compareList.map((p) => (
                  <td key={p.id} className="p-3 border-r last:border-r-0 border-slate-200 dark:border-slate-850">
                    <p className="line-clamp-3 text-[10px] text-slate-500 leading-relaxed font-sans">{p.description}</p>
                  </td>
                ))}
              </tr>

              {/* Direct Actions */}
              <tr className="bg-slate-50/25 dark:bg-slate-950/5 hover:bg-slate-100/10">
                <td className="p-3 font-black bg-slate-50/60 dark:bg-slate-950/20 max-w-[120px] uppercase text-[9px] text-slate-400 border-r border-slate-252 dark:border-slate-800">Actions</td>
                {compareList.map((p) => {
                  const inWish = wishlistIds.includes(p.id);
                  return (
                    <td key={p.id} className="p-3 border-r last:border-r-0 border-slate-200 dark:border-slate-850">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onSelectProduct(p.id)}
                          className="flex-grow h-8 text-[10px] font-black uppercase text-center bg-indigo-650 hover:bg-indigo-750 text-white rounded cursor-pointer transition-all flex items-center justify-center gap-1"
                        >
                          <ShoppingBag size={11} /> Inspect Listing
                        </button>
                        <button
                          onClick={() => onToggleWishlist(p.id)}
                          className={`p-2 rounded border cursor-pointer transition-all ${
                            inWish
                              ? "bg-rose-500/10 border-rose-500/20 text-rose-500"
                              : "bg-white hover:bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-805 text-slate-450 hover:text-rose-500"
                          }`}
                          title="Wishlist"
                        >
                          <Heart size={12} fill={inWish ? "currentColor" : "none"} />
                        </button>
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};
