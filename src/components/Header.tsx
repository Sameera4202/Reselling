import React from "react";
import { Search, Compass, BookOpen, Laptop, Home, Bike, PenTool, Grid, User as UserIcon, LogIn, Heart, MessageSquare, ShieldAlert, Download } from "lucide-react";
import { User } from "../types";

interface HeaderProps {
  currentUser: User | null;
  onNavigate: (view: 'home' | 'product-details' | 'dashboard' | 'admin' | 'portfolio') => void;
  onOpenAuth: (type: 'login' | 'register') => void;
  onLogout: () => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedCategory: string;
  onCategorySelect: (cat: string) => void;
  currentView: string;
}

export const CATEGORIES = [
  { name: "All", icon: Grid },
  { name: "Books", icon: BookOpen },
  { name: "Electronics", icon: Laptop },
  { name: "Hostel Essentials", icon: Home },
  { name: "Lab Equipment", icon: Compass },
  { name: "Cycles", icon: Bike },
  { name: "Stationery", icon: PenTool },
  { name: "Others", icon: Grid }
];

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onNavigate,
  onOpenAuth,
  onLogout,
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategorySelect,
  currentView
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 w-full transition-colors border-b bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 gap-4">
          
          {/* Logo */}
          <div 
            onClick={() => onNavigate("home")} 
            className="flex items-center space-x-2 cursor-pointer shrink-0"
            id="logo-container"
          >
            <div className="flex items-center justify-center w-8 h-8 rounded bg-indigo-600 dark:bg-indigo-500 text-white font-bold leading-none shadow-sm">
              <span className="font-extrabold text-lg tracking-tight">C</span>
            </div>
            <span className="hidden sm:block font-extrabold text-lg tracking-tight text-indigo-900 dark:text-indigo-100">
              Campus<span className="text-emerald-600 dark:text-emerald-400">Mart</span>
            </span>
          </div>

          {/* Search Bar - only shown on Home and inside header for quick access */}
          <div className="flex-1 max-w-md mx-4">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Search size={16} />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search textbooks, laptops, lab gear..."
                className="w-full h-8.5 pl-9 pr-4 rounded-full text-xs border transition-all outline-none bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-transparent focus:bg-white dark:focus:bg-slate-950 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Right Action Widgets */}
          <div className="flex items-center space-x-1.5 sm:space-x-3">
            
            {/* Portfolio Artifacts Button */}
            <button
              onClick={() => onNavigate("portfolio")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-all cursor-pointer ${
                currentView === 'portfolio'
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              id="get-code-btn"
              title="Get Java & SQL Artifacts"
            >
              <Download size={14} />
              <span className="hidden md:inline">Java + SQL Code</span>
            </button>



            {/* If Auth, show navigation, else Login triggers */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center space-x-2 p-1 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  id="profile-dropdown-btn"
                >
                  <img
                    src={currentUser.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80"}
                    alt={currentUser.name}
                    className="w-6.5 h-6.5 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <span className="hidden lg:block text-xs font-semibold max-w-[80px] truncate text-slate-700 dark:text-slate-300">
                    {currentUser.name.split(" ")[0]}
                  </span>
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-md border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-lg py-1 text-xs overflow-hidden z-50">
                    <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      Logged in as <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{currentUser.email}</p>
                    </div>
                    
                    <button
                      onClick={() => {
                        onNavigate("dashboard");
                        setProfileDropdownOpen(false);
                      }}
                      className="flex items-center w-full px-3 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 gap-2 font-medium cursor-pointer"
                    >
                      <UserIcon size={14} />
                      Student Dashboard
                    </button>

                    <button
                      onClick={() => {
                        onNavigate("dashboard"); // Messages resides inside dashboard
                        setProfileDropdownOpen(false);
                      }}
                      className="flex items-center w-full px-3 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 gap-2 font-medium cursor-pointer"
                    >
                      <MessageSquare size={14} />
                      My Messages
                    </button>

                    <button
                      onClick={() => {
                        onNavigate("dashboard"); // Wishlist also resides here
                        setProfileDropdownOpen(false);
                      }}
                      className="flex items-center w-full px-3 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 gap-2 font-medium cursor-pointer"
                    >
                      <Heart size={14} />
                      My Wishlist
                    </button>

                    {/* Admin Access Panel */}
                    {currentUser.role === "ADMIN" && (
                      <button
                        onClick={() => {
                          onNavigate("admin");
                          setProfileDropdownOpen(false);
                        }}
                        className="flex items-center w-full px-3 py-1.5 text-left text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 gap-2 font-semibold border-t border-slate-100 dark:border-slate-800 cursor-pointer"
                      >
                        <ShieldAlert size={14} />
                        Admin Dashboard
                      </button>
                    )}

                    <div className="border-t border-slate-100 dark:border-slate-800 mt-1"></div>
                    <button
                      onClick={() => {
                        onLogout();
                        setProfileDropdownOpen(false);
                      }}
                      className="flex items-center w-full px-3 py-1.5 text-left text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 gap-2 font-semibold cursor-pointer"
                    >
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => onOpenAuth("login")}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
                id="login-setup-btn"
              >
                <LogIn size={14} />
                <span>Log In</span>
              </button>
            )}

          </div>
        </div>

        {/* Categories flat scroller */}
        {currentView === "home" && (
          <div className="flex items-center gap-6 py-2 overflow-x-auto no-scrollbar border-t border-slate-200 dark:border-slate-800/80 shrink-0">
            {CATEGORIES.map((catStringObj) => {
              const Icon = catStringObj.icon;
              const isSelected = selectedCategory === catStringObj.name;
              return (
                <button
                  key={catStringObj.name}
                  onClick={() => onCategorySelect(catStringObj.name)}
                  className={`flex items-center gap-1.5 pb-1 text-xs font-bold uppercase tracking-wider transition-all border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? "text-indigo-600 dark:text-indigo-400 border-indigo-600 dark:border-indigo-400"
                      : "text-slate-500 dark:text-slate-400 border-transparent hover:text-indigo-600 dark:hover:text-indigo-400"
                  }`}
                >
                  <Icon size={13} />
                  <span>{catStringObj.name}</span>
                </button>
              );
            })}
          </div>
        )}

      </div>
    </header>
  );
};
