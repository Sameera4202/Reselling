import React, { useState, useEffect } from "react";
import { User, Product, Message } from "../types";
import { PlusCircle, Edit3, Trash2, Heart, MessageSquare, UserCircle, CheckCircle, PackageOpen, HelpCircle, Sparkles, Send, Tag, BookOpen, Clock, AlertCircle } from "lucide-react";

interface StudentDashboardProps {
  currentUser: User;
  onLogout: () => void;
  onSelectProduct: (id: string) => void;
  onOpenAuth: (type: 'login' | 'register') => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  currentUser,
  onLogout,
  onSelectProduct,
  onOpenAuth
}) => {
  const [activeTab, setActiveTab] = useState<'listings' | 'chat' | 'wishlist' | 'profile'>('listings');

  // Profile fields state
  const [profName, setProfName] = useState(currentUser.name);
  const [profCollege, setProfCollege] = useState(currentUser.college || "State Engineering College");
  const [profDept, setProfDept] = useState(currentUser.department || "Computer Science Engineering");
  const [profYear, setProfYear] = useState(currentUser.year || "3rd Year");
  const [profChanged, setProfChanged] = useState(false);

  // My listings state
  const [myListings, setMyListings] = useState<Product[]>([]);
  const [myWishlist, setMyWishlist] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  // Listing creation form state
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formCategory, setFormCategory] = useState("Books");
  const [formPrice, setFormPrice] = useState("");
  const [formCondition, setFormCondition] = useState<'NEW' | 'LIKE_NEW' | 'EXCELLENT' | 'GOOD' | 'FAIR'>('GOOD');
  const [formImgUrl, setFormImgUrl] = useState("");
  const [formGenerating, setFormGenerating] = useState(false);
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);

  // Messages Inbox state
  const [threads, setThreads] = useState<Message[]>([]);
  const [selectedThread, setSelectedThread] = useState<Message | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [threadTyping, setThreadTyping] = useState(false);

  // Fetch student items
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch public list and filter server-side
      const pRes = await fetch("/api/products");
      const pData = await pRes.json();
      const owned = pData.filter((p: Product) => p.sellerId === currentUser.id);
      setMyListings(owned);

      // Fetch wishlists
      const wRes = await fetch(`/api/wishlist/${currentUser.id}`);
      const wData = await wRes.json();
      setMyWishlist(wData);

      // Fetch message threads
      const mRes = await fetch(`/api/messages/inbox/${currentUser.id}`);
      const mData = await mRes.json();
      setThreads(mData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [currentUser.id]);

  // Save profile edit
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: currentUser.id,
          name: profName,
          college: profCollege,
          department: profDept,
          year: profYear
        })
      });
      if (res.ok) {
        setProfChanged(true);
        setTimeout(() => setProfChanged(false), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add / Edit submission
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPrice) return;

    const imagesArray = formImgUrl ? [formImgUrl.trim()] : [];

    const payload = {
      name: formName.trim(),
      description: formDesc.trim(),
      category: formCategory,
      price: Number(formPrice),
      condition: formCondition,
      images: imagesArray,
      sellerId: currentUser.id,
      sellerName: currentUser.name,
      sellerEmail: currentUser.email,
      sellerCollege: currentUser.college
    };

    try {
      if (editingId) {
        // Edit existing
        const res = await fetch(`/api/products/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          fetchDashboardData();
          resetForm();
        }
      } else {
        // Create new
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          fetchDashboardData();
          resetForm();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditClick = (p: Product) => {
    setEditingId(p.id);
    setFormName(p.name);
    setFormDesc(p.description);
    setFormCategory(p.category);
    setFormPrice(p.price.toString());
    setFormCondition(p.condition);
    setFormImgUrl(p.images[0] || "");
    setIsAdding(true);
  };

  const handleDeleteClick = async (pid: string) => {
    if (!window.confirm("Confirm deletion of this student listing?")) return;
    try {
      const res = await fetch(`/api/products/${pid}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleAvailableSold = async (p: Product) => {
    try {
      const newStatus = p.status === "AVAILABLE" ? "SOLD" : "AVAILABLE";
      const res = await fetch(`/api/products/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormName("");
    setFormDesc("");
    setFormCategory("Books");
    setFormPrice("");
    setFormCondition("GOOD");
    setFormImgUrl("");
    setSuggestedTags([]);
  };

  // AI COPY OPTIMIZATION AGENT
  const handleOptimizeListing = async () => {
    if (!formName.trim()) {
      alert("Input item title first to generate AI optimizations.");
      return;
    }
    setFormGenerating(true);
    try {
      const res = await fetch("/api/ai/listing-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formName,
          category: formCategory,
          condition: formCondition,
          targetPrice: formPrice || "negotiable"
        })
      });
      const data = await res.json();
      if (res.ok) {
        setFormDesc(data.description);
        if (data.tags) setSuggestedTags(data.tags);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFormGenerating(false);
    }
  };

  // Chat message send reply
  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedThread) return;

    const payload = {
      productId: selectedThread.productId,
      productName: selectedThread.productName,
      productPrice: selectedThread.productPrice,
      productImage: selectedThread.productImage,
      buyerId: selectedThread.buyerId,
      buyerName: selectedThread.buyerName,
      sellerId: selectedThread.sellerId,
      sellerName: selectedThread.sellerName,
      senderId: currentUser.id,
      message: replyText.trim()
    };

    setSendingReply(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setReplyText("");
        // Reload messages for this particular thread
        const rxRes = await fetch(`/api/messages/inbox/${currentUser.id}`);
        const rxData = await rxRes.json();
        setThreads(rxData);

        // If the logged in user is the seller replying to buyer, let's simulate AI buyer replying after a timeout!
        const isUserSeller = currentUser.id === selectedThread.sellerId;
        if (isUserSeller) {
          setThreadTyping(true);
          setTimeout(async () => {
            const pollRes = await fetch(`/api/messages/inbox/${currentUser.id}`);
            const pollData = await pollRes.json();
            setThreads(pollData);
            setThreadTyping(false);
          }, 3000);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSendingReply(false);
    }
  };

  // Group threads by unique buyerId-productId combinations to form coherent conversations
  const chatGroups = threads.reduce((acc: { [key: string]: Message[] }, msg) => {
    const key = `${msg.buyerId}-${msg.productId}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(msg);
    return acc;
  }, {});

  const lastThreadMessages = Object.keys(chatGroups).map(key => {
    const group = chatGroups[key];
    // Sort chronologically to get latest message
    group.sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    return group[group.length - 1];
  });

  const activeThreadHistory = selectedThread 
    ? chatGroups[`${selectedThread.buyerId}-${selectedThread.productId}`] || []
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 animate-fade-in">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-4 mb-6 border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-1.5">
            <UserCircle className="text-indigo-600 dark:text-indigo-400" size={28} />
            Student Central Hub
          </h1>
          <p className="text-xs text-zinc-500 mt-1">Manage listings, chat logs, wishlisted items, and verify academic profile credentials.</p>
        </div>

        {/* Quick logout */}
        <button
          onClick={onLogout}
          className="mt-3 sm:mt-0 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-zinc-50 hover:bg-zinc-150 border border-zinc-250 text-rose-500 dark:bg-zinc-900 dark:hover:bg-zinc-850 cursor-pointer text-center"
        >
          Logout Session
        </button>
      </div>

      {/* Main split grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Navigation block (1 col) */}
        <div className="space-y-1 bg-zinc-50/50 dark:bg-zinc-950 p-3 rounded-2xl border border-zinc-200/65 dark:border-zinc-805">
          <button
            onClick={() => setActiveTab('listings')}
            className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'listings'
                ? "bg-indigo-650 text-white shadow-md shadow-indigo-500/15"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            }`}
          >
            <PlusCircle size={15} />
            My Item Listings ({myListings.length})
          </button>
          
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'chat'
                ? "bg-indigo-650 text-white shadow-md shadow-indigo-500/15"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            }`}
          >
            <MessageSquare size={15} />
            Bargains & Inbox ({lastThreadMessages.length})
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'wishlist'
                ? "bg-indigo-650 text-white shadow-md shadow-indigo-500/15"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            }`}
          >
            <Heart size={15} />
            My Wishlist ({myWishlist.length})
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'profile'
                ? "bg-indigo-650 text-white shadow-md shadow-indigo-500/15"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            }`}
          >
            <UserCircle size={15} />
            Verified Profile Check
          </button>
        </div>

        {/* Dynamic central panel detail (3 cols) */}
        <div className="lg:col-span-3">
          
          {/* TAB 1: LISTINGS */}
          {activeTab === "listings" && (
            <div className="space-y-6">
              
              {/* If Add list open, show listing form, else normal grid */}
              {isAdding ? (
                <div className="bg-white dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-md animate-fade-in">
                  <div className="flex items-center justify-between border-b pb-3 mb-5 border-zinc-100 dark:border-zinc-900">
                    <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-50 uppercase tracking-wider block">
                      {editingId ? "Edit Student Listing" : "List New Item onto Campus"}
                    </h3>
                    <button onClick={resetForm} className="text-zinc-450 hover:text-zinc-650 dark:hover:text-zinc-100 text-xs font-semibold">
                      Discard Changes
                    </button>
                  </div>

                  {/* Form fields */}
                  <form onSubmit={handleProductSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] font-bold text-zinc-650 dark:text-zinc-400 block mb-1.5 uppercase">Product Item Title</label>
                        <input
                          type="text"
                          required
                          value={formName}
                          onChange={(e) => setFormName(e.target.value)}
                          placeholder="e.g. Firefox Target Gear Cycle 21-Speed"
                          className="w-full h-10 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-zinc-650 dark:text-zinc-400 block mb-1.5 uppercase">Market Category</label>
                        <select
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value)}
                          className="w-full h-10 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500"
                        >
                          <option value="Books">Books</option>
                          <option value="Electronics">Electronics</option>
                          <option value="Hostel Essentials">Hostel Essentials</option>
                          <option value="Lab Equipment">Lab Equipment</option>
                          <option value="Cycles">Cycles</option>
                          <option value="Stationery">Stationery</option>
                          <option value="Others">Others</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] font-bold text-zinc-650 dark:text-zinc-400 block mb-1.5 uppercase">Price (INR)</label>
                        <input
                          type="number"
                          required
                          value={formPrice}
                          onChange={(e) => setFormPrice(e.target.value)}
                          placeholder="e.g. 1500"
                          className="w-full h-10 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-zinc-650 dark:text-zinc-400 block mb-1.5 uppercase">Wear & Tear Condition</label>
                        <select
                          value={formCondition}
                          onChange={(e) => setFormCondition(e.target.value as any)}
                          className="w-full h-10 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500"
                        >
                          <option value="NEW">Brand New / Packed</option>
                          <option value="LIKE_NEW">Like New / Pristine</option>
                          <option value="EXCELLENT">Excellent / Barely used</option>
                          <option value="GOOD">Good / Functional</option>
                          <option value="FAIR">Fair / Visible scratches</option>
                        </select>
                      </div>
                    </div>

                    {/* Image URL fallback */}
                    <div>
                      <label className="text-[11px] font-bold text-zinc-650 dark:text-zinc-400 block mb-1.5 uppercase">Product Image URL (Optional CDN / Unsplash Links)</label>
                      <input
                        type="url"
                        value={formImgUrl}
                        onChange={(e) => setFormImgUrl(e.target.value)}
                        placeholder="e.g. https://images.unsplash.com/photo-..."
                        className="w-full h-10 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500 focus:bg-white"
                      />
                    </div>

                    {/* DYNAMIC SMART AI WRITING ASSISTANT */}
                    <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-indigo-750 dark:text-indigo-400 flex items-center gap-1.5">
                          <Sparkles size={14} className="text-amber-500 fill-amber-500" />
                          AI Smart Desc Copywriter
                        </span>
                        
                        <button
                          type="button"
                          disabled={formGenerating || !formName}
                          onClick={handleOptimizeListing}
                          className="px-3.5 py-1.5 rounded-lg bg-indigo-650 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-extrabold text-[10px] items-center gap-1 select-none transition-all cursor-pointer shadow-sm active:scale-95 flex"
                        >
                          {formGenerating ? "Analyzing blueprints..." : "Optimize Listing"}
                        </button>
                      </div>
                      
                      <p className="text-[10px] text-zinc-450 dark:text-zinc-400 leading-normal">
                        Input title, condition, and category above first. Clicking optimize drafts a high-conversion student-friendly specifications description with tags!
                      </p>

                      {/* Display active tags if any */}
                      {suggestedTags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Tag size={12} className="text-indigo-400" />
                          {suggestedTags.map((tag, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/10 text-[9px] font-bold tracking-wider">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Final detailed specification box */}
                    <div>
                      <label className="text-[11px] font-bold text-zinc-650 dark:text-zinc-400 block mb-1.5 uppercase">Detailed Specifications description</label>
                      <textarea
                        required
                        value={formDesc}
                        onChange={(e) => setFormDesc(e.target.value)}
                        placeholder="Describe exact purchase period, hostel pick-up, blueprint conditions, inclusions..."
                        rows={5}
                        className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500 focus:bg-white"
                      />
                    </div>

                    {/* Submit box buttons */}
                    <button
                      type="submit"
                      className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white rounded-xl text-xs font-bold transition-all shadow-md mt-2 cursor-pointer text-center"
                    >
                      {editingId ? "Save modified specifications" : "Publish Active Campus Listing"}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Dashboard stats widgets */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850/60 shadow-sm">
                      <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Currently listed</span>
                      <span className="text-2xl font-black text-zinc-900 dark:text-zinc-50 block mt-1">{myListings.length} Products</span>
                    </div>

                    <div className="p-4 rounded-2xl border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850/60 shadow-sm">
                      <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Sold listings</span>
                      <span className="text-2xl font-black text-emerald-500 block mt-1">
                        {myListings.filter(p => p.status === "SOLD").length} Items
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850/60 shadow-sm">
                      <button
                        onClick={() => setIsAdding(true)}
                        className="flex items-center justify-center gap-1.5 w-full h-12 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl text-xs font-black transition-all shadow-md active:scale-95 cursor-pointer mt-0.5"
                      >
                        <PlusCircle size={15} /> Post Student Ad
                      </button>
                    </div>
                  </div>

                  {/* Listings grids control table */}
                  <div className="border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850/65 rounded-3xl p-5 shadow-sm">
                    <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-50 border-b border-zinc-100 dark:border-zinc-900 pb-3 mb-4">
                      My Campus Catalog Management
                    </h3>

                    {myListings.length > 0 ? (
                      <div className="divide-y divide-zinc-100 dark:divide-zinc-900/40">
                        {myListings.map((p) => (
                          <div key={p.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 first:pt-0 last:pb-0">
                            
                            {/* Product Info left card */}
                            <div className="flex items-center space-x-3.5">
                              <img src={p.images[0]} alt={p.name} className="w-12 h-12 rounded-xl object-cover border border-zinc-200/50" referrerPolicy="no-referrer" />
                              <div>
                                <h4 onClick={() => onSelectProduct(p.id)} className="font-extrabold text-xs text-zinc-800 dark:text-zinc-150 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer line-clamp-1 leading-normal">
                                  {p.name}
                                </h4>
                                <div className="flex items-center space-x-2 text-[10px] text-zinc-400 font-bold tracking-tight mt-1 uppercase">
                                  <span>Rs. {p.price}</span>
                                  <span>•</span>
                                  <span>{p.category}</span>
                                  <span>•</span>
                                  <span className={p.status === "SOLD" ? "text-rose-500 font-black": "text-emerald-500 font-black"}>{p.status}</span>
                                </div>
                              </div>
                            </div>

                            {/* Options controls buttons */}
                            <div className="flex items-center space-x-2 self-end sm:self-auto">
                              {/* Toggle Sold/Available */}
                              <button
                                onClick={() => toggleAvailableSold(p)}
                                className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                                  p.status === "SOLD"
                                    ? "bg-rose-50 border-rose-100 dark:bg-rose-950/20 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 hover:text-emerald-500"
                                    : "bg-emerald-50 border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:text-rose-500"
                                }`}
                                title="Toggle item sold status log"
                              >
                                {p.status === "AVAILABLE" ? "Mark as Sold" : "Mark Available"}
                              </button>

                              {/* Edit stats */}
                              <button
                                onClick={() => handleEditClick(p)}
                                className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-450 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                                title="Edit specifications"
                              >
                                <Edit3 size={14} />
                              </button>

                              {/* Delete stats */}
                              <button
                                onClick={() => handleDeleteClick(p.id)}
                                className="p-2 rounded-lg border border-rose-200 text-rose-500 hover:bg-rose-50 dark:border-rose-950/20 dark:hover:bg-rose-950/20"
                                title="Delete listing"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>

                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-10 space-y-2 text-zinc-400">
                        <PackageOpen size={36} className="mx-auto text-zinc-300" />
                        <p className="font-semibold text-xs leading-normal">You haven't listed any campus items yet.</p>
                      </div>
                    )}

                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 2: MESSAGES SYSTEM CHATS */}
          {activeTab === "chat" && (
            <div className="border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850/65 rounded-3xl overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-12 min-h-[460px]">
              
              {/* Inbox list pane (5 cols) */}
              <div className="md:col-span-5 border-r border-zinc-150 dark:border-zinc-900 p-4 space-y-3.5 max-h-[480px] overflow-y-auto">
                <h3 className="font-extrabold text-xs text-zinc-400 uppercase tracking-widest block border-b pb-2 mb-2 border-zinc-100 dark:border-zinc-900">
                  Negotiation Threads
                </h3>

                {lastThreadMessages.length > 0 ? (
                  <div className="space-y-2">
                    {lastThreadMessages.map((t) => {
                      // Determine the counterparty name in the preview list
                      const isMeSender = t.senderId === currentUser.id;
                      const counterpartyName = currentUser.id === t.buyerId ? t.sellerName : t.buyerName;
                      const active = selectedThread && selectedThread.productId === t.productId && (selectedThread.buyerId === t.buyerId);

                      return (
                        <div
                          key={t.id}
                          onClick={() => setSelectedThread(t)}
                          className={`p-3 rounded-2xl border transition-all cursor-pointer text-left leading-normal ${
                            active
                              ? "bg-indigo-600 border-indigo-600 text-white"
                              : "bg-zinc-50 dark:bg-zinc-900/60 border-zinc-150 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-850"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-black truncate max-w-[120px]">
                              {counterpartyName}
                            </span>
                            <span className={`text-[9px] font-semibold ${active ? "text-indigo-200" : "text-zinc-400"}`}>
                              {new Date(t.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </span>
                          </div>

                          <span className={`text-[10px] font-bold block truncate pb-0.5 ${active ? "text-indigo-100" : "text-zinc-500"}`}>
                            Re: {t.productName}
                          </span>

                          <p className={`text-[11px] truncate ${active ? "text-indigo-200" : "text-zinc-400"}`}>
                            {isMeSender ? `You: ${t.message}` : `${counterpartyName}: ${t.message}`}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-zinc-400 space-y-2">
                    <MessageSquare size={24} className="mx-auto text-zinc-300" />
                    <p className="text-xs font-semibold">Message inbox is currently empty.</p>
                  </div>
                )}
              </div>

              {/* Chat details pane (7 cols) */}
              <div className="md:col-span-7 flex flex-col h-[480px]">
                {selectedThread ? (
                  <div className="flex flex-col h-full bg-zinc-50/20 dark:bg-zinc-950/30">
                    
                    {/* Chat Item heading info banner */}
                    <div onClick={() => onSelectProduct(selectedThread.productId)} className="bg-white dark:bg-zinc-950 border-b border-zinc-150 dark:border-zinc-900 px-4 py-3 cursor-pointer flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <img src={selectedThread.productImage} alt={selectedThread.productName} className="w-8 h-8 rounded-lg object-cover" referrerPolicy="no-referrer" />
                        <div>
                          <h4 className="font-extrabold text-xs text-zinc-800 dark:text-zinc-100 leading-snug truncate max-w-[170px]">{selectedThread.productName}</h4>
                          <span className="text-[10px] text-zinc-400 font-bold">Rs. {selectedThread.productPrice}</span>
                        </div>
                      </div>
                      
                      <div className="text-[10px] px-2 py-0.5 bg-zinc-100 dark:bg-zinc-900 border text-zinc-500 rounded-md">
                        Check Ad
                      </div>
                    </div>

                    {/* Messages Body scroller */}
                    <div className="flex-grow overflow-y-auto p-4 space-y-3.5 text-xs">
                      {activeThreadHistory.map((m) => {
                        const isMe = m.senderId === currentUser.id;
                        return (
                          <div
                            key={m.id}
                            className={`flex flex-col max-w-[85%] ${isMe ? "ml-auto items-end" : "mr-auto items-start"}`}
                          >
                            <div
                              className={`p-3 rounded-2xl ${
                                isMe
                                  ? "bg-indigo-600 text-white rounded-br-none"
                                  : "bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-bl-none shadow-sm"
                              }`}
                            >
                              <p className="leading-snug">{m.message}</p>
                            </div>
                            <span className="text-[9px] text-zinc-400 mt-0.5">
                              {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        );
                      })}

                      {/* AI Buyer typing indicator */}
                      {threadTyping && (
                        <div className="flex flex-col items-start mr-auto max-w-[80%]">
                          <div className="p-2.5 bg-zinc-200 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl text-zinc-500 flex items-center space-x-1 shadow-sm">
                            <span className="w-1.5 h-1.5 bg-zinc-400 dark:bg-zinc-650 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                            <span className="w-1.5 h-1.5 bg-zinc-400 dark:bg-zinc-650 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                            <span className="w-1.5 h-1.5 bg-zinc-400 dark:bg-zinc-650 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Chat reply entry form */}
                    <form onSubmit={handleSendReply} className="bg-white dark:bg-zinc-950 p-3 border-t border-zinc-150 dark:border-zinc-900 flex gap-2">
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Say: e.g. 'Yes! Let's meet at hostels gates after 4 PM lecture!'"
                        className="flex-1 h-10 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border text-zinc-900 dark:text-zinc-100 border-zinc-204 dark:border-zinc-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500"
                      />
                      <button
                        type="submit"
                        disabled={sendingReply || !replyText.trim()}
                        className="h-10 w-10 flex items-center justify-center bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50"
                      >
                        <Send size={15} />
                      </button>
                    </form>

                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-zinc-400 bg-zinc-50/10 p-6 text-center">
                    <BookOpen size={40} className="text-zinc-300 mb-2" />
                    <p className="text-xs font-semibold">Select a negotiation conversation thread to begin bargaining history chat logs.</p>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 3: WISHLIST BOOKMARKS */}
          {activeTab === "wishlist" && (
            <div className="border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850/65 rounded-3xl p-5 shadow-sm">
              <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-50 border-b border-zinc-100 dark:border-zinc-900 pb-3 mb-4">
                My Bookmarked Marketplace items
              </h3>

              {myWishlist.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {myWishlist.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => onSelectProduct(p.id)}
                      className="p-3 bg-zinc-50/50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex space-x-3.5 cursor-pointer hover:border-indigo-550 transition-all"
                    >
                      <img src={p.images[0]} alt={p.name} className="w-16 h-16 rounded-xl object-cover border" referrerPolicy="no-referrer" />
                      
                      <div className="flex-grow flex flex-col justify-between overflow-hidden">
                        <div>
                          <h4 className="font-extrabold text-xs text-zinc-850 dark:text-zinc-150 line-clamp-1 leading-normal group-hover:text-indigo-600">
                            {p.name}
                          </h4>
                          <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 block mt-1">Rs. {p.price}</span>
                        </div>
                        
                        <div className="flex items-center justify-between text-[10px] text-zinc-450 dark:text-zinc-505">
                          <span className="font-bold underline uppercase">{p.category}</span>
                          <span>Posted {new Date(p.createdDate).toLocaleDateString([], { month: "short", day: "numeric" })}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 space-y-2 text-zinc-400">
                  <Heart size={36} className="mx-auto text-zinc-300" />
                  <p className="font-semibold text-xs text-zinc-450 leading-normal">Your saved wishlist is currently empty.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PROFILE CREDENTIALS EDIT */}
          {activeTab === "profile" && (
            <div className="border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850/65 rounded-3xl p-6 shadow-sm">
              <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-50 border-b border-zinc-100 dark:border-zinc-900 pb-3 mb-4">
                Verified Student Identity Profile
              </h3>

              {profChanged && (
                <div className="bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 p-3 rounded-2xl text-xs font-semibold mb-4 text-center">
                  Success! Institutional credential profile coordinates synchronized.
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                
                {/* College verification certificate badge mock */}
                <div className="p-4 rounded-2xl border border-emerald-200/50 bg-emerald-500/5 flex items-center space-x-3.5 mb-2">
                  <CheckCircle className="text-emerald-500 shrink-0" size={24} />
                  <div>
                    <h4 className="text-xs font-extrabold text-zinc-800 dark:text-zinc-100 uppercase tracking-widest block">Institution Email Verified Match</h4>
                    <p className="text-[10px] text-zinc-500 mt-1">Student credential bound securely block ledger to email domain: <b className="text-indigo-650 dark:text-indigo-400">{currentUser.email}</b></p>
                  </div>
                </div>

                <div className="relative">
                  <label className="text-[10px] font-bold text-zinc-650 dark:text-zinc-400 block mb-1.5 uppercase">Full Student Name</label>
                  <input
                    type="text"
                    required
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="w-full h-10 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-901 border text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>

                <div className="relative">
                  <label className="text-[10px] font-bold text-zinc-650 dark:text-zinc-400 block mb-1.5 uppercase">Institution / University name</label>
                  <input
                    type="text"
                    required
                    value={profCollege}
                    onChange={(e) => setProfCollege(e.target.value)}
                    className="w-full h-10 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-901 border text-zinc-909 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-655 dark:text-zinc-400 block mb-1.5 uppercase">Department</label>
                    <input
                      type="text"
                      required
                      value={profDept}
                      onChange={(e) => setProfDept(e.target.value)}
                      className="w-full h-10 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-901 border text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-655 dark:text-zinc-400 block mb-1.5 uppercase">Academic Year</label>
                    <input
                      type="text"
                      required
                      value={profYear}
                      onChange={(e) => setProfYear(e.target.value)}
                      className="w-full h-10 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-901 border text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 outline-none text-xs focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-bold rounded-xl text-xs transition-all shadow-md cursor-pointer text-center"
                >
                  Synchronize Coordinates
                </button>

              </form>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
