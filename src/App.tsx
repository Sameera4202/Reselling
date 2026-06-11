import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ListingCard } from "./components/ListingCard";
import { ProductDetail } from "./components/ProductDetail";
import { AuthModal } from "./components/AuthModal";
import { StudentDashboard } from "./components/StudentDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
import { PortfolioArtifacts } from "./components/PortfolioArtifacts";
import { CampusMap } from "./components/CampusMap";
import { AppState, Product, User } from "./types";
import { Sparkles, SlidersHorizontal, BookOpen, AlertCircle, ShoppingBag, ShieldAlert, Cpu } from "lucide-react";
import { ReelsStories } from "./components/ReelsStories";
import { AIChatBot } from "./components/AIChatBot";
import { StationerySubcategories } from "./components/StationerySubcategories";
import { ProductCompare } from "./components/ProductCompare";
import { SwiggyBanner } from "./components/SwiggyBanner";

export default function App() {
  // Global View Navigation State
  const [currentView, setCurrentView] = useState<'home' | 'product-details' | 'dashboard' | 'admin' | 'portfolio'>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [homeTab, setHomeTab] = useState<'grid' | 'map'>('grid');

  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalType, setAuthModalType] = useState<'login' | 'register' | 'forgot'>('login');

  // Filters state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [conditionFilter, setConditionFilter] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortOrder, setSortOrder] = useState<'latest' | 'price-low' | 'price-high' | 'popular'>('latest');

  // Products Data catalog state
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  // Comparison & Stationery states
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [activeSubcategory, setActiveSubcategory] = useState<string>("");

  const handleAddToCompare = (product: Product) => {
    setCompareList(prev => {
      const exists = prev.some(p => p.id === product.id);
      if (exists) {
        return prev.filter(p => p.id !== product.id);
      }
      if (prev.length >= 3) {
        alert("Campus comparison is optimized for up to 3 listings side-by-side!");
        return prev;
      }
      return [...prev, product];
    });
  };

  useEffect(() => {
    setActiveSubcategory("");
  }, [selectedCategory]);

  // Dark Mode is permanently disabled/defaulted to false
  const isDarkMode = false;

  // AI Recommendation State
  const [aiInterestText, setAiInterestText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState<any[]>([]);

  // Fetch product listings with filters from server-side APIs
  const fetchProductsListings = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (searchTerm) queryParams.append("search", searchTerm);
      if (selectedCategory && selectedCategory !== "All") queryParams.append("category", selectedCategory);
      if (conditionFilter) queryParams.append("condition", conditionFilter);
      if (minPrice) queryParams.append("minPrice", minPrice);
      if (maxPrice) queryParams.append("maxPrice", maxPrice);
      queryParams.append("sort", sortOrder);

      const res = await fetch(`/api/products?${queryParams.toString()}`);
      const data = await res.json();
      if (res.ok) {
        let filtered = data;
        if (activeSubcategory && selectedCategory === "Stationery") {
          const sub = activeSubcategory.toLowerCase();
          filtered = data.filter((p: any) => 
            p.name.toLowerCase().includes(sub) || 
            p.description.toLowerCase().includes(sub)
          );
        }
        setProducts(filtered);
      }
    } catch (err) {
      console.error("Failed to retrieve products listings: ", err);
    } finally {
      setLoading(false);
    }
  };

  // Perform search / category listing updates
  useEffect(() => {
    const debouncedFetch = setTimeout(() => {
      fetchProductsListings();
    }, 250); // Small debounce

    return () => clearTimeout(debouncedFetch);
  }, [searchTerm, selectedCategory, conditionFilter, minPrice, maxPrice, sortOrder, activeSubcategory]);

  // Fetch user wishlist IDs when logged in
  const fetchUserWishlistIds = async () => {
    if (!currentUser) {
      setWishlistIds([]);
      return;
    }
    try {
      const res = await fetch(`/api/wishlist/${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setWishlistIds(data.map((p: Product) => p.id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUserWishlistIds();
  }, [currentUser?.id]);

  // Handle Wishlist Toggle
  const handleToggleWishlist = async (productId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/wishlist/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, productId })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.status === "ADDED") {
          setWishlistIds(prev => [...prev, productId]);
        } else {
          setWishlistIds(prev => prev.filter(id => id !== productId));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenAuth = (type: 'login' | 'register') => {
    setAuthModalType(type);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setAuthModalOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView("home");
  };

  // TRIGGER AI PERSONALIZED RECOMMENDATIONS CONCIERGE via Gemini SDK call
  const triggerAiRecommendations = async () => {
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userInterests: aiInterestText,
          currentCourse: currentUser?.department || "General Curriculum",
          selectedCategory
        })
      });
      const data = await res.json();
      if (res.ok && data.recommendations) {
        setAiRecommendations(data.recommendations);
      }
    } catch (err) {
      console.error("AI recommend crashed:", err);
    } finally {
      setAiLoading(false);
    }
  };

  // Perform initial auto recommend when profile changes to make UI feel very alive
  useEffect(() => {
    if (currentUser) {
      setAiInterestText(`Academics and general peer trading`);
      triggerAiRecommendations();
    }
  }, [currentUser?.id]);

  // Navigate back to catalog details helper
  const handleSelectProduct = (id: string) => {
    setSelectedProductId(id);
    setCurrentView("product-details");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors text-slate-900 dark:text-slate-100 font-sans">
      
      {/* Header component */}
      <Header
        currentUser={currentUser}
        onNavigate={(view) => {
          setCurrentView(view);
          setSelectedProductId(null);
        }}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
        currentView={currentView}
      />

      {/* Main Container Content */}
      <main className="flex-grow py-6" id="main-content-layout">
        
        {/* HOMEPAGE VIEW */}
        {currentView === "home" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Elegant Hero Banner */}
            <Hero
              currentUser={currentUser}
              onPostItemClick={() => {
                if (!currentUser) {
                  handleOpenAuth("login");
                } else {
                  setCurrentView("dashboard");
                }
              }}
              onExploreClick={() => {
                const resultsSection = document.getElementById("results");
                if (resultsSection) {
                  resultsSection.scrollIntoView({ behavior: "smooth" });
                }
              }}
            />

            {/* Split Grid for Sidebar Filters + Listings Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start pt-4" id="results">
              
              {/* Sidebar controls (1 col) */}
              <div className="space-y-6">
                
                {/* Advanced sorting & parameters */}
                <div className="border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-4 rounded-lg shadow-sm space-y-3">
                  <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
                    <SlidersHorizontal size={13} /> Catalog Filters
                  </h3>

                  {/* Pricing slider boxes */}
                  <div className="space-y-1.5 border-t pt-2.5 border-slate-100 dark:border-slate-800/80">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-tight">Price ceiling (INR)</span>
                    <div className="flex items-center gap-1.55">
                      <input
                        type="number"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        placeholder="Min"
                        className="w-full h-8 px-2 rounded-md text-xs bg-slate-100 dark:bg-slate-850 border border-transparent text-slate-900 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500"
                      />
                      <span className="text-slate-400 text-xs">-</span>
                      <input
                        type="number"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        placeholder="Max"
                        className="w-full h-8 px-2 rounded-md text-xs bg-slate-100 dark:bg-slate-850 border border-transparent text-slate-900 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Match condition select */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-tight">Specific Condition</span>
                    <select
                      value={conditionFilter}
                      onChange={(e) => setConditionFilter(e.target.value)}
                      className="w-full h-8 px-2 rounded-md text-xs bg-slate-100 dark:bg-slate-850 border border-transparent text-slate-900 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="">Any Condition</option>
                      <option value="NEW">Brand New / Packed</option>
                      <option value="LIKE_NEW">Like New / Pristine</option>
                      <option value="EXCELLENT">Excellent state</option>
                      <option value="GOOD">Good / Tested functional</option>
                      <option value="FAIR">Fair / Worn item</option>
                    </select>
                  </div>

                  {/* Sorting dropdown */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-tight">Sorting metrics</span>
                    <select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value as any)}
                      className="w-full h-8 px-2 rounded-md text-xs bg-slate-100 dark:bg-slate-850 border border-transparent text-slate-900 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="latest">Recently Added Decls</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="popular">Popularity / Most viewed</option>
                    </select>
                  </div>

                </div>

                {/* AI INTELLIGENT MATCHING CONCIERGE (Gemini endpoint) */}
                <div className="border border-indigo-150 dark:border-indigo-900/40 bg-indigo-50/25 dark:bg-indigo-950/10 rounded-lg p-4 shadow-sm space-y-3">
                  <div className="flex items-center space-x-1.5">
                    <Sparkles className="text-amber-500 fill-amber-500 animate-pulse" size={15} />
                    <h3 className="font-extrabold text-xs text-indigo-900 dark:text-indigo-350 uppercase tracking-wider block">
                      AI Matching Concierge
                    </h3>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                    Explain what course textbooks, laptop models, or laboratory setups you need. Let Gemini matching agents verify available listings on campus for you!
                  </p>

                  <div className="space-y-2">
                    <textarea
                      value={aiInterestText}
                      onChange={(e) => setAiInterestText(e.target.value)}
                      placeholder="e.g. 'Looking for 3rd semester CSE core syllabus guides or mechanical blueprints'"
                      rows={3}
                      className="w-full p-2 rounded-md text-xs bg-white dark:bg-slate-900 border text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    />

                    <button
                      onClick={triggerAiRecommendations}
                      disabled={aiLoading || !aiInterestText.trim()}
                      className="w-full h-8.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 text-white rounded-md text-xs font-bold transition-all shadow-sm active:scale-98 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {aiLoading ? "Searching campus lockers..." : "Match campus listings"}
                    </button>
                  </div>

                  {/* AI match results listings render */}
                  {aiRecommendations.length > 0 && (
                    <div className="space-y-2 pt-2.5 border-t border-indigo-500/10 animate-fade-in text-xs border-dashed">
                      <span className="font-extrabold text-[9px] text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">AI Hand-Picked Matches:</span>
                      
                      {aiRecommendations.map((rec, index) => (
                        <div
                          key={index}
                          onClick={() => {
                            if (rec.productId) {
                              handleSelectProduct(rec.productId);
                            } else {
                              // Fallback check if it was mock text
                              setSearchTerm(rec.title);
                            }
                          }}
                          className="p-2 bg-white dark:bg-slate-900 border border-indigo-200/45 dark:border-indigo-900/30 text-left hover:border-indigo-500 hover:shadow-xs rounded duration-150 cursor-pointer transition-all leading-normal space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-black text-slate-800 dark:text-slate-200 truncate max-w-[125px]">{rec.title}</span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-605 dark:text-emerald-405 text-[8px] font-black">{rec.suitability || "Match"}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">"{rec.reason}"</p>
                        </div>
                      ))}
                    </div>
                  )}

                </div>

              </div>

              {/* Listings catalog list (3 cols) */}
              <div className="lg:col-span-3 space-y-6">
                
                {/* Instagram style Stories and handovers timeline */}
                <ReelsStories />

                {/* Stationery Detailed subcategory filters */}
                {selectedCategory === "Stationery" && (
                  <StationerySubcategories 
                    activeSubcategory={activeSubcategory}
                    onSelectSubcategory={setActiveSubcategory}
                  />
                )}

                {/* Side-by-side Product Specifications Comparer */}
                {compareList.length > 0 && (
                  <ProductCompare
                    compareList={compareList}
                    onRemoveFromCompare={(id) => setCompareList(prev => prev.filter(p => p.id !== id))}
                    onClearCompare={() => setCompareList([])}
                    onSelectProduct={handleSelectProduct}
                    onToggleWishlist={handleToggleWishlist}
                    wishlistIds={wishlistIds}
                  />
                )}

                {/* Horizontal navigation tabs selector */}
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2 mb-4" id="view-tabs">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setHomeTab("grid")} 
                      className={`pb-2 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                        homeTab === "grid" 
                          ? "text-indigo-650 border-indigo-650 dark:text-indigo-400 dark:border-indigo-400 font-extrabold" 
                          : "text-slate-450 dark:text-slate-500 border-transparent hover:text-slate-650"
                      }`}
                    >
                      📋 Grid Catalog ({products.length})
                    </button>
                    <button 
                      onClick={() => setHomeTab("map")} 
                      className={`pb-2 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                        homeTab === "map" 
                          ? "text-indigo-650 border-indigo-650 dark:text-indigo-400 dark:border-indigo-400 font-extrabold" 
                          : "text-slate-450 dark:text-slate-500 border-transparent hover:text-slate-650"
                      }`}
                    >
                      🗺️ Interactive Campus Map
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono hidden sm:inline uppercase">Radar telemetry active</span>
                </div>

                {homeTab === "map" ? (
                  <CampusMap 
                    products={products} 
                    onSelectProduct={handleSelectProduct} 
                    isDarkMode={isDarkMode} 
                  />
                ) : (
                  loading ? (
                    <div className="flex flex-col items-center justify-center py-20 min-h-[300px]">
                      <div className="w-9 h-9 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                      <p className="mt-4 text-xs font-semibold text-zinc-400">Filtering catalog database logs...</p>
                    </div>
                  ) : (
                    <>
                      {products.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                          {products.map((p) => (
                            <ListingCard
                              key={p.id}
                              product={p}
                              currentUser={currentUser}
                              isWishlisted={wishlistIds.includes(p.id)}
                              onToggleWishlist={handleToggleWishlist}
                              onSelectProduct={handleSelectProduct}
                              onOpenAuth={handleOpenAuth}
                              onAddToCompare={handleAddToCompare}
                              isInCompare={compareList.some(comp => comp.id === p.id)}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850/65 rounded-3xl p-12 text-center space-y-3.5 max-w-xl mx-auto">
                          <ShoppingBag size={48} className="mx-auto text-zinc-300 transform rotate-12" />
                          <h3 className="font-extrabold text-base text-zinc-800 dark:text-zinc-150 tracking-tight">No campus matches found</h3>
                          <p className="text-xs text-zinc-550 dark:text-zinc-405 leading-relaxed max-w-[280px] mx-auto">No student listings currently fit your active search or condition filters. Try adjusting categories or keywords!</p>
                          
                          <button
                            onClick={() => {
                              setSearchTerm("");
                              setSelectedCategory("All");
                              setConditionFilter("");
                              setMinPrice("");
                              setMaxPrice("");
                            }}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl text-xs font-black transition-all cursor-pointer"
                          >
                            Clear Filters
                          </button>
                        </div>
                      )}
                    </>
                  )
                )}

              </div>

            </div>

          </div>
        )}

        {/* DETAILED SPECIFICATIONS & NEGOTIATIONS VIEW */}
        {currentView === "product-details" && selectedProductId && (
          <ProductDetail
            productId={selectedProductId}
            currentUser={currentUser}
            isWishlisted={wishlistIds.includes(selectedProductId)}
            onToggleWishlist={handleToggleWishlist}
            onBack={() => setCurrentView("home")}
            onOpenAuth={handleOpenAuth}
          />
        )}

        {/* DYNAMIC DASHBOARD STUDENT VIEWS */}
        {currentView === "dashboard" && currentUser && (
          <StudentDashboard
            currentUser={currentUser}
            onLogout={handleLogout}
            onSelectProduct={handleSelectProduct}
            onOpenAuth={handleOpenAuth}
          />
        )}

        {/* DYNAMIC COMPLIANCE ADMIN VIEW */}
        {currentView === "admin" && currentUser && currentUser.role === "ADMIN" && (
          <AdminDashboard
            onSelectProduct={handleSelectProduct}
          />
        )}

        {/* PORTFOLIO ARTIFACTS VIEW */}
        {currentView === "portfolio" && (
          <PortfolioArtifacts />
        )}

      </main>

      {/* Footer view */}
      <footer className="bg-zinc-950 text-zinc-450 dark:bg-black py-10 border-t border-zinc-900 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center font-black">
              <span>CM</span>
            </div>
            <span className="font-black text-white text-base tracking-tight">CampusMart Portfolio Console</span>
          </div>

          <p className="text-xs max-w-lg mx-auto text-zinc-500">
            A production-ready classifieds architecture engineered to facilitate peer-to-peer student exchanges without transaction fees or commercial agent interventions. High-fidelity prototypes powered with Gemini AI matching.
          </p>

          <div className="border-t border-zinc-900 pt-5 text-[11px] font-mono text-zinc-600 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span>© 2026 CampusMart Project Group. Academic placements submission framework.</span>
            <div className="flex items-center gap-4">
              <span className="hover:text-zinc-400 cursor-pointer">PostgreSQL/MySQL blueprints V1</span>
              <span className="hover:text-zinc-400 cursor-pointer">JWT Token security</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive Authentication Dialog drawer */}
      {authModalOpen && (
        <AuthModal
          modalType={authModalType}
          onClose={() => setAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
          setModalType={setAuthModalType}
        />
      )}

      {/* Swiggy real-time notification alerts popover */}
      <SwiggyBanner />

      {/* Floating conversational AI chatbot concierge */}
      <AIChatBot
        products={products}
        onSelectProduct={handleSelectProduct}
        currentUser={currentUser}
      />

    </div>
  );
}
