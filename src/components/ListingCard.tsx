import React from "react";
import { Heart, Eye, CheckCircle2, ShoppingBag } from "lucide-react";
import { Product, User } from "../types";

interface ListingCardProps {
  product: Product;
  currentUser: User | null;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
  onOpenAuth: (type: 'login' | 'register') => void;
  onAddToCompare?: (product: Product) => void;
  isInCompare?: boolean;
}

export const ListingCard: React.FC<ListingCardProps> = ({
  product,
  currentUser,
  isWishlisted,
  onToggleWishlist,
  onSelectProduct,
  onOpenAuth,
  onAddToCompare,
  isInCompare = false
}) => {

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      onOpenAuth("login");
      return;
    }
    onToggleWishlist(product.id);
  };

  const getConditionStyle = (cond: string) => {
    switch (cond) {
      case "NEW":
        return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
      case "LIKE_NEW":
        return "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20";
      case "EXCELLENT":
        return "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20";
      case "GOOD":
        return "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20";
      default:
        return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
    }
  };

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(product.price);

  return (
    <div
      onClick={() => onSelectProduct(product.id)}
      className="group relative flex flex-col h-full rounded-lg overflow-hidden cursor-pointer transition-shadow duration-200 border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md"
      id={`product-card-${product.id}`}
    >
      {/* Product Image Holder */}
      <div className="relative aspect-4/3 w-full bg-slate-100 dark:bg-slate-850 overflow-hidden">
        
        {/* SOLD Overlay */}
        {product.status === "SOLD" && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-xs">
            <span className="px-3 py-1 rounded text-[10px] font-black tracking-wider border border-rose-500 text-rose-400 bg-rose-500/10 uppercase">
              Sold Out
            </span>
          </div>
        )}

        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
          referrerPolicy="no-referrer"
        />

        {/* Condition tag */}
        <span className={`absolute top-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-black border uppercase tracking-tight ${getConditionStyle(product.condition)}`}>
          {product.condition.replace("_", " ")}
        </span>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistClick}
          className={`absolute top-2 left-2 p-1.5 rounded border transition-all active:scale-95 cursor-pointer ${
            isWishlisted
              ? "bg-rose-500/10 border-rose-500/30 text-rose-505"
              : "bg-white/90 dark:bg-slate-900/90 border-transparent text-slate-500 hover:text-rose-505 dark:text-slate-400"
          }`}
          title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          id={`wishlist-toggle-${product.id}`}
        >
          <Heart size={14} fill={isWishlisted ? "currentColor" : "none"} />
        </button>

        {/* Category Label at Bottom Left overlay */}
        <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-indigo-650 text-white text-[9px] font-black tracking-wider uppercase">
          {product.category}
        </span>
      </div>

      {/* Card Content Details */}
      <div className="flex flex-col flex-grow p-3">
        {/* Price and Action Grid */}
        <div className="flex items-baseline justify-between mb-1">
          <span className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">
            {formattedPrice}
          </span>
          <div className="flex items-center gap-2">
            {onAddToCompare && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToCompare(product);
                }}
                className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase border transition-all cursor-pointer ${
                  isInCompare
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-slate-50 hover:bg-slate-150 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                }`}
                title="Compare up to 3 listings side-by-side"
              >
                {isInCompare ? "⚖️ Linked" : "⚖️ Compare"}
              </button>
            )}
            <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
              <Eye size={11} /> {product.views || 0}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100 line-clamp-2 leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {product.name}
        </h3>

        {/* Description Snippet */}
        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-normal">
          {product.description}
        </p>

        {/* Footer: Seller info */}
        <div className="mt-auto pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <img
              src={product.sellerAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80"}
              alt={product.sellerName}
              className="w-5 h-5 rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
            <span className="text-[10px] font-bold text-slate-600 dark:text-slate-350 max-w-[80px] truncate">
              {product.sellerName}
            </span>
          </div>

          <span className="text-[9px] text-slate-400 font-bold uppercase">
            {new Date(product.createdDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
        </div>
      </div>
    </div>
  );
};
