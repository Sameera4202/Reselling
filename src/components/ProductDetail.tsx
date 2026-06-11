import React, { useState, useEffect } from "react";
import { ArrowLeft, Heart, MessageSquare, ShieldCheck, Calendar, Eye, Send, Star, AlertTriangle, Sparkles, MapPin } from "lucide-react";
import { Product, User, Message, Review } from "../types";

interface ProductDetailProps {
  productId: string;
  currentUser: User | null;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onBack: () => void;
  onOpenAuth: (type: 'login' | 'register') => void;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({
  productId,
  currentUser,
  isWishlisted,
  onToggleWishlist,
  onBack,
  onOpenAuth
}) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [activeImage, setActiveImage] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Chat/Negotiation engine
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [typedMessage, setTypedMessage] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const [typingStatus, setTypingStatus] = useState(false);

  // Reviews Engine
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Report Section
  const [reportReason, setReportReason] = useState("");
  const [reportSuccess, setReportSuccess] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);

  // Fetch product, reviews, and logs
  const fetchProductData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/products/${productId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setProduct(data);
      if (data.images && data.images.length > 0) {
        setActiveImage(data.images[0]);
      }

      // Fetch reviews
      const rRes = await fetch(`/api/products/${productId}/reviews`);
      const rData = await rRes.json();
      setReviews(rData);

      // Fetch messages history
      if (currentUser) {
        const mRes = await fetch(`/api/messages/inbox/${currentUser.id}`);
        const mData = await mRes.json();
        // Filter messages belonging to this product and this user as buyer
        const filtered = mData.filter((m: Message) => m.productId === productId && (m.buyerId === currentUser.id));
        setChatMessages(filtered);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductData();
  }, [productId, currentUser?.id]);

  // Handle send message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth("login");
      return;
    }
    if (!typedMessage.trim() || !product) return;

    const payload = {
      productId: product.id,
      productName: product.name,
      productPrice: product.price,
      productImage: product.images[0],
      buyerId: currentUser.id,
      buyerName: currentUser.name,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      senderId: currentUser.id,
      message: typedMessage.trim()
    };

    setSendingMsg(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setChatMessages(prev => [...prev, data]);
        setTypedMessage("");

        // Trigger loading indicator to simulate realistic typing speed from seller
        setTypingStatus(true);
        setTimeout(async () => {
          // Poll message inbox after 2 seconds to fetch the updated Gemini-simulated student counter-bargain reply
          try {
            const rxRes = await fetch(`/api/messages/inbox/${currentUser.id}`);
            const rxData = await rxRes.json();
            const filtered = rxData.filter((m: Message) => m.productId === productId && (m.buyerId === currentUser.id));
            setChatMessages(filtered);
          } catch (pollingErr) {
            console.error(pollingErr);
          } finally {
            setTypingStatus(false);
          }
        }, 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSendingMsg(false);
    }
  };

  // Post Review
  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth("login");
      return;
    }
    if (!reviewText.trim() || !product) return;

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewerName: currentUser.name,
          rating: reviewRating,
          comment: reviewText.trim()
        })
      });
      if (res.ok) {
        const data = await res.json();
        setReviews(prev => [...prev, data]);
        setReviewText("");
        setReviewRating(5);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  // Submit report ticket
  const handleReportProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth("login");
      return;
    }
    if (!reportReason.trim() || !product) return;

    setSubmittingReport(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          productName: product.name,
          reporterName: currentUser.name,
          reason: reportReason.trim()
        })
      });
      if (res.ok) {
        setReportSuccess(true);
        setReportReason("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReport(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-zinc-500">
        <div className="w-10 h-10 border-4 border-indigo-650 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 font-semibold text-xs text-zinc-400">Retrieving campus listing catalog...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12 max-w-xl mx-auto">
        <AlertTriangle className="mx-auto text-amber-500 mb-4" size={48} />
        <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50">Ad listing not found</h2>
        <p className="text-sm text-zinc-500 mt-2">The listing might have been removed or flagged for safety.</p>
        <button onClick={onBack} className="mt-6 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-650 text-white rounded-xl text-sm font-semibold">
          <ArrowLeft size={16} /> กลับหน้าหลัก
        </button>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(product.price);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 animate-fade-in text-slate-900 dark:text-slate-100">
      
      {/* Back CTA Button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 py-1.5 px-3 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-650 dark:hover:text-indigo-400 bg-slate-105 dark:bg-slate-900/60 hover:bg-slate-200 dark:hover:bg-slate-900 rounded transition-all border border-slate-200 dark:border-slate-800/80 mb-4 cursor-pointer"
      >
        <ArrowLeft size={13} /> Back to Catalog
      </button>

      {/* Main product card showcase split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Images & Reports & Safety (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Main Visual Carousel mockup */}
          <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg p-3 overflow-hidden shadow-xs">
            <div className="aspect-16/10 rounded bg-slate-100 dark:bg-slate-950 overflow-hidden relative border border-slate-200 dark:border-slate-800">
              {product.status === "SOLD" && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/65 backdrop-blur-sm">
                  <span className="px-5 py-2.5 rounded text-xs font-black tracking-widest border border-rose-500 text-rose-400 bg-rose-500/10 uppercase">
                    Sold Out
                  </span>
                </div>
              )}
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Thumbnail selector */}
            {product.images.length > 1 && (
              <div className="flex items-center space-x-2 mt-2 overflow-x-auto py-1">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImage(img)}
                    className={`relative w-12 h-12 rounded border-2 overflow-hidden shrink-0 transition-all ${
                      activeImage === img ? "border-indigo-600 shadow-xs" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="Thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description Block */}
          <div className="border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-5 rounded-lg shadow-xs">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-50 border-b border-slate-150 dark:border-slate-800 pb-2 mb-3 uppercase tracking-wider">
              Item Specifications
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line text-justify">
              {product.description}
            </p>
          </div>

          {/* Reviews & Ratings section */}
          <div className="border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-5 rounded-lg shadow-xs">
            <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-805 pb-2 mb-3 uppercase tracking-wider">
              P2P Feedback & Verification ({reviews.length})
            </h3>

            {/* Reviews list */}
            {reviews.length > 0 ? (
              <div className="space-y-3 mb-4 max-h-52 overflow-y-auto pr-1">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-2.5 rounded border border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/30">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{rev.reviewerName}</span>
                      <div className="flex items-center text-amber-400 gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={10} fill={i < rev.rating ? "currentColor" : "none"} />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-550 dark:text-slate-400 italic">"{rev.comment}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-405 dark:text-slate-500 mb-4 italic">No reviews yet for this student seller listing. Be the first to verify transaction!</p>
            )}

            {/* Write a review forms */}
            <form onSubmit={handlePostReview} className="space-y-3 border-t border-slate-105 dark:border-slate-800/40 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">Rate Seller interaction</span>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 rounded transition-colors text-amber-400 hover:scale-110 active:scale-95"
                    >
                      <Star size={14} fill={star <= reviewRating ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Suggest meeting efficiency or item condition accuracy..."
                rows={2}
                className="w-full p-2 rounded-md text-xs bg-slate-50 dark:bg-slate-950 border text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900"
              />

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full h-8.5 bg-slate-900 hover:bg-slate-950 dark:bg-slate-800 dark:hover:bg-slate-750 text-white rounded text-xs font-bold transition-all cursor-pointer"
              >
                Post Buyer Review
              </button>
            </form>
          </div>

          {/* Reporting Panel */}
          <div className="border bg-rose-50/10 dark:bg-rose-950/5 border-rose-200/50 dark:border-rose-900/10 rounded-lg p-5">
            <div className="flex items-start space-x-2.5 mb-2.5">
              <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Ad Credibility & Compliance</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Scams (advance deposit requirements) are prohibited. Flag suspicious items below for automated AI Moderation reviews.</p>
              </div>
            </div>

            {reportSuccess ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-2.5 rounded text-xs font-bold animate-fade-in">
                Thank you! Your ticket has been filed. Our AI Automated Compliance unit will inspect this product instantly in the Admin panel.
              </div>
            ) : (
              <form onSubmit={handleReportProduct} className="flex gap-2">
                <input
                  type="text"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Reason: e.g., 'UPI advance scam', 'Fake prices'"
                  className="flex-1 px-2.5 h-8.5 text-xs rounded bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-100 border border-slate-200 dark:border-slate-800 outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="px-3 h-8.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded transition-all shadow-xs"
                >
                  File Ticket
                </button>
              </form>
            )}
          </div>

        </div>

        {/* Right Side: Fast Buy / Chat with AI Student Bargainer / Pricing (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Metadata pricing Card */}
          <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg p-5 shadow-xs space-y-3">
            
            <div className="flex justify-between items-start gap-3">
              <div>
                <span className="inline-block px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-450 border border-indigo-200/40 dark:border-indigo-800/30 text-[9px] font-black uppercase tracking-wider rounded">
                  {product.category}
                </span>
                <h1 className="text-lg font-extrabold text-slate-900 dark:text-slate-50 tracking-tight mt-1">
                  {product.name}
                </h1>
              </div>

              {/* Heart Wishlist toggler */}
              <button
                onClick={() => {
                  if (!currentUser) {
                    onOpenAuth("login");
                    return;
                  }
                  onToggleWishlist(product.id);
                }}
                className={`p-1.5 rounded border transition-all ${
                  isWishlisted
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-500"
                    : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-500"
                }`}
              >
                <Heart size={15} fill={isWishlisted ? "currentColor" : "none"} />
              </button>
            </div>

            {/* Large Price Display */}
            <div className="flex items-center justify-between border-y border-slate-100 dark:border-slate-800/80 py-2.5">
              <div>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Price listed</span>
                <span className="text-xl font-black text-slate-900 dark:text-slate-50 tracking-tight">{formattedPrice}</span>
              </div>

              <div className="text-right">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Item condition</span>
                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-black bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                  {product.condition.replace("_", " ")}
                </span>
              </div>
            </div>

            {/* Extra product metrics */}
            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500">
              <div className="flex items-center gap-1 bg-slate-50/50 dark:bg-slate-950/40 p-2 rounded border border-slate-155/40 dark:border-slate-800/50">
                <Eye size={12} className="text-slate-450" />
                <span>{product.views} unique views</span>
              </div>
              <div className="flex items-center gap-1 bg-slate-50/50 dark:bg-slate-950/40 p-2 rounded border border-slate-155/40 dark:border-slate-800/50">
                <Calendar size={12} className="text-slate-450" />
                <span>Posted {new Date(product.createdDate).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Physical Seller Card details */}
            <div className="p-3 rounded border border-slate-150 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/10 space-y-2.5">
              <div className="flex items-center space-x-2.5">
                <img
                  src={product.sellerAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80"}
                  alt={product.sellerName}
                  className="w-9.5 h-9.5 rounded object-cover"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <div className="flex items-center gap-0.5">
                    <span className="font-extrabold text-xs text-slate-850 dark:text-slate-150">{product.sellerName}</span>
                    <ShieldCheck size={12} className="text-emerald-500" title="Institution Mail Verified" />
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium">{product.sellerEmail}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] border-t border-slate-150/50 dark:border-slate-800/50 pt-2 text-slate-500">
                <div>
                  <span className="font-bold underline block text-[9px]">University</span>
                  <span className="text-slate-700 dark:text-slate-300 truncate max-w-full block font-semibold">{product.sellerCollege}</span>
                </div>
                <div>
                  <span className="font-bold underline block text-[9px]">Major Track</span>
                  <span className="text-slate-700 dark:text-slate-300 truncate max-w-full block font-semibold">B.Tech Senior</span>
                </div>
              </div>
            </div>

          </div>

          {/* AI INTERACTIVE COUNTER BARGAIN CHAT ENGINE */}
          <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg overflow-hidden shadow-xs flex flex-col h-[330px]">
            
            {/* Header chat block */}
            <div className="bg-indigo-600 dark:bg-indigo-650 px-3.5 py-2 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <img
                    src={product.sellerAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80"}
                    alt={product.sellerName}
                    className="w-7 h-7 rounded-full border border-white/20 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-400 border-2 border-indigo-600 rounded-full"></span>
                </div>
                <div>
                  <h4 className="font-bold text-xs tracking-wide">{product.sellerName}</h4>
                  <span className="text-[9px] text-indigo-200 flex items-center gap-0.5">
                    <Sparkles size={10} className="text-amber-300 fill-amber-300 animate-pulse" /> Active Campus Peer
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-mono bg-white/10 px-2 py-0.5 rounded border border-white/10">
                <MapPin size={10} /> SECURE LOBBY
              </div>
            </div>

            {/* Messaging Body history details */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-slate-50/50 dark:bg-slate-900/10 text-xs">
              
              {/* Default Welcome guide prompt */}
              <div className="text-center py-1.5 max-w-[240px] mx-auto text-[9px] text-slate-400 bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded">
                Start interactive student bargaining. Discuss price reduction or local campus handover locations!
              </div>

              {chatMessages.map((msg) => {
                const isMe = msg.senderId === currentUser?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[80%] ${isMe ? "ml-auto items-end" : "mr-auto items-start"}`}
                  >
                    <div
                      className={`p-2 rounded ${
                        isMe
                          ? "bg-indigo-650 text-white rounded-br-none"
                          : "bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none shadow-xs"
                      }`}
                    >
                      <p className="leading-snug text-xs">{msg.message}</p>
                    </div>
                    <span className="text-[8px] text-slate-400 mt-0.5 uppercase tracking-wide">
                      {isMe ? "Sent" : product.sellerName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}

              {/* Typing indicator simulator */}
              {typingStatus && (
                <div className="flex flex-col items-start mr-auto max-w-[80%]">
                  <div className="p-2 bg-slate-100 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded rounded-bl-none text-zinc-500 flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-700 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-700 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-705 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                  <span className="text-[8px] text-slate-400 mt-0.5">{product.sellerName} typing counter offer...</span>
                </div>
              )}
            </div>

            {/* Chat Send Action Form */}
            <div className="border-t border-slate-150 dark:border-slate-800 p-2 bg-white dark:bg-slate-950">
              {currentUser ? (
                <form onSubmit={handleSendMessage} className="flex gap-1.5">
                  <input
                    type="text"
                    value={typedMessage}
                    onChange={(e) => setTypedMessage(e.target.value)}
                    placeholder="Bargain: e.g., 'Would you take Rs. 38,000 bro?'"
                    className="flex-1 h-8.5 px-2.5 rounded bg-slate-50 dark:bg-slate-900 text-slate-950 dark:text-slate-100 border border-slate-205 dark:border-slate-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={sendingMsg || !typedMessage.trim()}
                    className="h-8.5 w-8.5 flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white rounded transition-all shadow active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    <Send size={13} />
                  </button>
                </form>
              ) : (
                <div className="text-center py-1">
                  <button
                    onClick={() => onOpenAuth("login")}
                    className="px-4 py-1.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded transition-all shadow-xs cursor-pointer"
                  >
                    Login to bargain with seller
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
