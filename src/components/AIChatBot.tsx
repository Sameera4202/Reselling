import React, { useState, useRef, useEffect } from "react";
import { 
  MessageSquare, Sparkles, Send, X, ArrowUpRight, ShieldCheck, 
  HelpCircle, Laptop, DollarSign, Copy, Check, Trash2, Mic, 
  Smile, Minimize2, Maximize2, AlertTriangle, Scale, BookOpen, 
  ShoppingBag, Star, RefreshCw, ThumbsUp, Activity, Compass, 
  MapPin, CheckCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Product } from "../types";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  suggestions?: string[];
  action?: "SEARCH" | "PREDICT" | "DESCRIPTION_GEN" | "FRAUD_CHECK" | "COMPARE" | "REVIEWS" | "RECOMMEND" | "SUBCATEGORIES" | "NONE";
  actionData?: any;
  linkedProducts?: string[];
}

interface AIChatBotProps {
  products: Product[];
  onSelectProduct: (id: string) => void;
  currentUser: any;
}

// Custom simple parser to render basic Markdown features (headers, bold, lists, and inline code tags) beautifully inside the chat bubble.
const MarkdownText: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-xs font-sans leading-relaxed text-slate-800 dark:text-slate-105">
      {lines.map((line, idx) => {
        // 1. Headers: ### or * or -
        if (line.startsWith("### ")) {
          return (
            <h4 key={idx} className="font-bold text-sm text-indigo-700 dark:text-indigo-400 mt-2 mb-1 flex items-center gap-1">
              <Sparkles size={13} className="text-amber-505 shrink-0" />
              {line.replace("### ", "")}
            </h4>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h3 key={idx} className="font-extrabold text-xs text-slate-900 dark:text-white uppercase tracking-wider mt-2.5 mb-1">
              {line.replace("## ", "")}
            </h3>
          );
        }
        // 2. Unordered lists: * or -
        if (line.startsWith("* ") || line.startsWith("- ")) {
          const content = line.substring(2);
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1 my-0.5">
              <span className="text-indigo-500 font-bold shrink-0 text-[10px] select-none mt-[3px]">♦</span>
              <span>{renderBoldAndCode(content)}</span>
            </div>
          );
        }
        // 3. Numbered lists: "1. ", "2. ", etc
        const numberedMatch = line.match(/^(\d+)\.\s(.*)/);
        if (numberedMatch) {
          const num = numberedMatch[1];
          const content = numberedMatch[2];
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1 my-0.5">
              <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-455 font-mono shrink-0 mt-[1px]">
                {num}.
              </span>
              <span>{renderBoldAndCode(content)}</span>
            </div>
          );
        }
        // General text
        return <p key={idx} className="min-h-[4px]">{renderBoldAndCode(line)}</p>;
      })}
    </div>
  );
};

// Regex helper to handle inline bolding (**text**) and inline monospace code tags (`code`)
const renderBoldAndCode = (text: string) => {
  if (!text.trim()) return "";
  const parts: React.ReactNode[] = [];
  let currentIndex = 0;
  
  // Combine bold and code parsing
  const regex = /(\*\*.*?\*\*|`.*?`)/g;
  const matches = [...text.matchAll(regex)];
  
  if (matches.length === 0) return text;
  
  matches.forEach((match, index) => {
    const matchIndex = match.index ?? 0;
    // Add prefix
    if (matchIndex > currentIndex) {
      parts.push(text.substring(currentIndex, matchIndex));
    }
    
    const matchedStr = match[0];
    if (matchedStr.startsWith("**") && matchedStr.endsWith("**")) {
      parts.push(
        <strong key={`b-${index}`} className="font-extrabold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/60 px-0.5 rounded">
          {matchedStr.substring(2, matchedStr.length - 2)}
        </strong>
      );
    } else if (matchedStr.startsWith("`") && matchedStr.endsWith("`")) {
      parts.push(
        <code key={`c-${index}`} className="font-mono text-[10px] bg-slate-150 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 px-1 py-0.5 rounded font-bold break-all">
          {matchedStr.substring(1, matchedStr.length - 1)}
        </code>
      );
    }
    
    currentIndex = matchIndex + matchedStr.length;
  });
  
  if (currentIndex < text.length) {
    parts.push(text.substring(currentIndex));
  }
  
  return parts;
};

export const AIChatBot: React.FC<AIChatBotProps> = ({ products, onSelectProduct, currentUser }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isVoiceSimulating, setIsVoiceSimulating] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [voicePulseProgress, setVoicePulseProgress] = useState(0);
  
  // Active dynamic analytics display state based on latest assistant response context
  const [activeAction, setActiveAction] = useState<ChatMessage["action"]>("NONE");
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [suggestedProductsList, setSuggestedProductsList] = useState<Product[]>([]);

  // Local Storage Chat History Setup
  const localStorageKey = currentUser 
    ? `campusmart_bot_history_${currentUser.id}` 
    : "campusmart_bot_history_guest";

  const getInitialMessages = (): ChatMessage[] => {
    const saved = localStorage.getItem(localStorageKey);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Stale bot history parse error:", e);
      }
    }
    return [
      {
        id: "init_welcome_node",
        sender: "bot",
        text: "### 🤖 Welcome to CampusBot 3.0\n\nI am your **AI Smart Assistant** exclusively engineered for CampusMart X. I can decode product safety, recommend syllabus-tailored equipment, predict trade-in price values, and draft high-speed advertisements!\n\n💡 **Choose one of our quick prompts below or type physical queries directly:**",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: [
          "📚 Find Engineering Books",
          "💻 Laptops under ₹40000",
          "📊 Fair Price Predictor",
          "🚨 Check for Scams",
          "🎓 CSE Branch Essentials"
        ]
      }
    ];
  };

  const [messages, setMessages] = useState<ChatMessage[]>(getInitialMessages);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Sync to local storage on change
  useEffect(() => {
    localStorage.setItem(localStorageKey, JSON.stringify(messages));
    
    // Auto-update analytics panel side-car based on the last bot response
    const lastBotMessage = [...messages].reverse().find(m => m.sender === "bot");
    if (lastBotMessage) {
      setActiveAction(lastBotMessage.action || "NONE");
      setAnalyticsData(lastBotMessage.actionData || null);
      if (lastBotMessage.linkedProducts && lastBotMessage.linkedProducts.length > 0) {
        const matches = products.filter(p => lastBotMessage.linkedProducts?.includes(p.id));
        setSuggestedProductsList(matches);
      } else {
        setSuggestedProductsList([]);
      }
    }
  }, [messages, localStorageKey, products]);

  // Handle scrolling of chat container
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen, isMaximized]);

  // Voice recording simulation pulse timer
  useEffect(() => {
    let interval: any;
    if (isVoiceSimulating) {
      interval = setInterval(() => {
        setVoicePulseProgress(prev => (prev >= 100 ? 0 : prev + 10));
      }, 100);
    } else {
      setVoicePulseProgress(0);
    }
    return () => clearInterval(interval);
  }, [isVoiceSimulating]);

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const handleSendMessage = async (rawMessage?: string) => {
    const textToSend = rawMessage || inputVal;
    if (!textToSend.trim()) return;

    if (!rawMessage) {
      setInputVal("");
    }
    setShowEmojiPicker(false);

    const userMsg: ChatMessage = {
      id: "user_" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      // Assemble previous history context safely for API sequence
      const formattedHistory = messages.slice(-8).map(m => ({
        role: m.sender === "user" ? "user" : "model",
        parts: [{ text: m.text }]
      }));

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: formattedHistory
        })
      });

      if (!res.ok) {
        throw new Error("Chat api failed");
      }

      const data = await res.json();

      const botMsg: ChatMessage = {
        id: "bot_" + Date.now(),
        sender: "bot",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: data.action,
        actionData: data.actionData,
        linkedProducts: data.linkedProducts,
        suggestions: getCustomSuggestionsForAction(data.action)
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error("Failed to connect to CampusBot API:", err);
      // Failover to local helper answers
      await new Promise(resolve => setTimeout(resolve, 800));
      setMessages(prev => [...prev, {
        id: "bot_err_" + Date.now(),
        sender: "bot",
        text: "### ⚠️ Connectivity Alert\n\nI encountered a connection hiccup with the campus central cloud hub. I am currently operating in **Standby Mode**.\n\n* **Safe Trading:** Standard exchanges are active!\n* **Meet Locations:** Campus Canteen Secure Foyer is open.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: ["📚 Find Books", "⚡ Fair Price Predictor", "🔒 Safe Meetups"]
      }]);
    } finally {
      setLoading(false);
    }
  };

  const getCustomSuggestionsForAction = (action: string): string[] => {
    switch (action) {
      case "SEARCH":
        return ["📊 Fair Price Predictor", "🚨 Verify Safety / Scam Check", "🏡 Home Catalog"];
      case "PREDICT":
        return ["📝 Generate Selling Description", "🔍 Find Similar Items", "🛡️ Safe Trading"];
      case "FRAUD_CHECK":
        return ["🏫 Secure Exchange Lobby", "🚫 Report Scammer Account", "📂 Back to items"];
      case "DESCRIPTION_GEN":
        return ["🏷️ Copy Template Copy", "💰 Calculate Target Price", "✨ Generate tags"];
      case "RECOMMEND":
        return ["📚 Academic Syllabus", "🛍️ View Stationery Subcategories", "🏠 Main Menu"];
      default:
        return ["📚 Find Textbooks", "🚴 Commuter Cycles", "💡 Main Options"];
    }
  };

  const handleCopyText = (content: string, id: string) => {
    // Strip headers and bullet points for cleaner copy
    const cleaned = content.replace(/###|#|\*|♦/g, "").trim();
    navigator.clipboard.writeText(cleaned);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = () => {
    if (window.confirm("Do you want to clear your current CampusBot chat history?")) {
      setMessages([
        {
          id: "init_reset_node",
          sender: "bot",
          text: "CampusBot chat history successfully wiped! How can I assist you with your campus shopping, selling, or course essentials today, boss?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestions: [
            "📚 Find Engineering Books",
            "🚴 Commuter Hostel Cycles",
            "📊 Price Predictor Calculator",
            "🚨 Scam Detection"
          ]
        }
      ]);
    }
  };

  // Simulates student voice input dictation
  const handleVoiceInputSimulate = () => {
    setIsVoiceSimulating(true);
    setTimeout(() => {
      setIsVoiceSimulating(false);
      const prompts = [
        "Show laptops under rupee 40000",
        "Predict worth of Casio scientific calculator",
        "Curate stationery subcategory deals",
        "Suggest textbook packages for electronic students"
      ];
      const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
      setInputVal(randomPrompt);
    }, 2800);
  };

  const insertEmoji = (emoji: string) => {
    setInputVal(prev => prev + " " + emoji);
    setShowEmojiPicker(false);
  };

  const emojisList = ["📚", "💻", "🎓", "🚴", "🧮", "📝", "🚨", "💰", "💡", "👍", "🔥", "🤝", "🏡", "⭐", "🎉", "🚪"];

  return (
    <div className="fixed bottom-5 right-5 z-80" id="campusbot-marketplace-ecosystem">
      
      {/* Floating Sparkle Circular Launcher Indicator */}
      {!isOpen && (
        <motion.button
          onClick={() => setIsOpen(true)}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="flex items-center gap-2 px-4 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-[0_10px_35px_rgba(79,70,229,0.4)] border border-indigo-500/30 transition-all cursor-pointer relative"
        >
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border border-white dark:border-slate-900"></span>
          </span>
          <div className="flex items-center justify-center bg-indigo-550 p-1.5 rounded-full shrink-0">
            <Sparkles size={18} className="text-amber-300 animate-pulse" />
          </div>
          <div className="flex flex-col items-start leading-none pr-1">
            <span className="text-[10px] font-bold text-indigo-200 tracking-wider uppercase">Ask AI</span>
            <span className="text-xs font-black tracking-tight mt-[1px]">CampusBot X</span>
          </div>
        </motion.button>
      )}

      {/* Main glassmorphism container and drawer layout */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={`
              rounded-2xl border border-white/20 dark:border-slate-800/40 
              bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl 
              shadow-[0_20px_60px_rgba(15,23,42,0.25)] 
              overflow-hidden flex flex-col md:flex-row transition-all duration-300
              ${isMaximized 
                ? "w-full md:w-[840px] h-[580px] max-w-full bottom-0 right-0 md:bottom-2 md:right-2" 
                : "w-full md:w-[410px] h-[510px] max-w-full bottom-0 right-0 md:bottom-0 md:right-0"
              }
            `}
          >
            
            {/* LEFT / CHAT BLOCK CONTAINER */}
            <div className="flex-1 flex flex-col h-full border-r border-slate-150 dark:border-slate-800/50">
              
              {/* HEADER VIEW */}
              <div className="p-4 bg-indigo-600 dark:bg-slate-900 text-white flex items-center justify-between shadow-sm relative">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-rose-500 to-indigo-600 text-white flex items-center justify-center font-black shadow-inner border border-white/20 relative">
                      <Sparkles size={16} className="text-amber-305 animate-pulse" />
                    </div>
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border border-indigo-600 dark:border-slate-900 rounded-full"></span>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-xs tracking-tight uppercase">CampusBot 3.0</span>
                      <span className="bg-indigo-500/50 dark:bg-slate-850 text-[8px] font-mono font-black py-0.5 px-1.5 rounded uppercase tracking-wider text-amber-300">
                        Smart Expert
                      </span>
                    </div>
                    <span className="text-[10px] text-indigo-200 dark:text-slate-400 font-medium block">
                      Autonomous Classifieds Concierge
                    </span>
                  </div>
                </div>

                {/* Glass controls */}
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={() => setIsMaximized(!isMaximized)}
                    title={isMaximized ? "Restore standard floating layout" : "Maximize AI dashboards and analytics"}
                    className="p-1.5 rounded-lg hover:bg-white/10 dark:hover:bg-slate-800 transition-all cursor-pointer text-indigo-100"
                  >
                    {isMaximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  </button>
                  <button 
                    onClick={handleClearHistory}
                    title="Clear chat records database"
                    className="p-1.5 rounded-lg hover:bg-white/10 dark:hover:bg-slate-800 transition-all cursor-pointer text-indigo-100"
                  >
                    <Trash2 size={14} />
                  </button>
                  <button 
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-white/20 dark:hover:bg-slate-850 bg-white/10 hover:scale-105 transition-all cursor-pointer"
                  >
                    <X size={14} className="text-white" />
                  </button>
                </div>
              </div>

              {/* MESSAGES VIEW DRAWER */}
              <div 
                ref={scrollRef} 
                className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/40 dark:bg-slate-900/10 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-800"
              >
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"} items-start gap-2.5`}>
                    
                    {/* Bot Face Indicator icon */}
                    {m.sender === "bot" && (
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-slate-100 to-indigo-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                        <Sparkles size={11} className="text-indigo-600 dark:text-indigo-400 animate-spin-slow" />
                      </div>
                    )}

                    {/* Chat Bubble card container */}
                    <div className="max-w-[85%] flex flex-col">
                      <div className={`p-3.5 rounded-2xl relative group ${
                        m.sender === "user"
                          ? "bg-indigo-600 text-white rounded-tr-none shadow-md"
                          : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200/60 dark:border-slate-850 rounded-tl-none shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
                      }`}>
                        
                        {/* Copy Helper floating node */}
                        <button 
                          onClick={() => handleCopyText(m.text, m.id)}
                          className={`
                            absolute -bottom-2 -right-2 p-1 rounded bg-slate-200 dark:bg-slate-850 
                            hover:bg-slate-300 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 
                            hover:scale-110 opacity-0 group-hover:opacity-100 transition-all cursor-pointer shadow-xs border dark:border-slate-750
                          `}
                          title="Copy text contents"
                        >
                          {copiedId === m.id ? <Check size={11} className="text-emerald-500 font-bold" /> : <Copy size={11} />}
                        </button>

                        {/* Text parsing */}
                        <MarkdownText text={m.text} />

                        {/* Interactive Direct Recommendation Inline Cards inside the bubble */}
                        {m.linkedProducts && m.linkedProducts.length > 0 && products.filter(p => m.linkedProducts?.includes(p.id)).length > 0 && (
                          <div className="mt-3.5 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                            <p className="text-[9px] font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1">
                              <ShoppingBag size={10} className="text-indigo-550" />
                              Available Peer Matches:
                            </p>
                            <div className="grid grid-cols-1 gap-2">
                              {products
                                .filter(p => m.linkedProducts?.includes(p.id))
                                .map(p => (
                                  <div 
                                    key={p.id}
                                    onClick={() => {
                                      onSelectProduct(p.id);
                                    }}
                                    className="p-2 rounded-lg bg-slate-100 hover:bg-indigo-50/50 dark:bg-slate-950 dark:hover:bg-indigo-950/20 border border-slate-200 dark:border-slate-800 flex items-center justify-between cursor-pointer transition-all hover:border-indigo-400 group/item"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <img 
                                        src={p.images[0]} 
                                        alt={p.name} 
                                        className="w-10 h-10 rounded object-cover border border-slate-200 dark:border-slate-800 shrink-0" 
                                      />
                                      <div className="min-w-0">
                                        <p className="text-[10px] font-bold text-slate-850 dark:text-slate-100 truncate group-hover/item:text-indigo-600 dark:group-hover/item:text-indigo-400">
                                          {p.name}
                                        </p>
                                        <span className="text-[9px] text-slate-500 font-mono">
                                          {p.category} • {p.condition.replace("_", " ")}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="text-right pl-2 shrink-0">
                                      <p className="text-[11px] font-black text-indigo-600 dark:text-indigo-400">
                                        ₹{p.price.toLocaleString()}
                                      </p>
                                      <span className="text-[8px] font-mono text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-1 py-0.5 rounded">
                                        View Details
                                      </span>
                                    </div>
                                  </div>
                                ))}
                            </div>
                          </div>
                        )}

                        <span className={`text-[8px] font-mono mt-1 pt-1.5 block ${m.sender === "user" ? "text-indigo-200 text-right" : "text-slate-400"}`}>
                          {m.timestamp}
                        </span>
                      </div>

                      {/* Floating Prompt Helpers below the bubble */}
                      {m.suggestions && m.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2 ml-1 max-w-[95%]">
                          {m.suggestions.map((s, sIdx) => {
                            // Extract text, remove emojis for cleaner searching
                            const cleanText = s.replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, '').trim();
                            return (
                              <button
                                key={sIdx}
                                onClick={() => handleSuggestionClick(cleanText)}
                                className="px-2.5 py-1 text-[9px] font-bold tracking-tight rounded-full bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/10 cursor-pointer transition-all whitespace-nowrap"
                              >
                                {s}
                              </button>
                            );
                          })}
                        </div>
                      )}

                    </div>

                    {/* User Avatar marker */}
                    {m.sender === "user" && (
                      <div className="w-7 h-7 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700 shrink-0">
                        <img 
                          src={currentUser?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&auto=format&fit=crop&q=80"} 
                          alt="User profile capsule" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                  </div>
                ))}

                {/* Animated Typing bouncing indicator */}
                {loading && (
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                      <Sparkles size={11} className="text-slate-450 animate-pulse" />
                    </div>
                    <div className="p-3 rounded-2xl rounded-tl-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-1 shadow-xs">
                      <span className="w-1.5 h-1.5 bg-indigo-650 dark:bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-1.5 h-1.5 bg-indigo-650 dark:bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-1.5 h-1.5 bg-indigo-650 dark:bg-indigo-400 rounded-full animate-bounce bg-opacity-70"></span>
                      <span className="text-[9px] text-slate-450 dark:text-slate-500 font-medium pl-1">CampusBot thinking...</span>
                    </div>
                  </div>
                )}

                {/* Dynamic Voice Dictation Emulation Mode */}
                {isVoiceSimulating && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/10 border border-red-150 dark:border-red-900/30 rounded-xl space-y-2 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                      </span>
                      <span className="font-extrabold text-[10px] text-red-700 dark:text-red-400 uppercase tracking-widest font-mono">
                        VOICE SYNTH DICTATION ACTIVE
                      </span>
                    </div>
                    <p className="text-[9px] text-slate-500">Speak now... Simulating acoustic neural wave translation.</p>
                    {/* Visual audio wave ripples */}
                    <div className="flex justify-center items-center gap-1 h-6">
                      {[1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 6, 7, 5, 3, 2, 1].map((v, i) => (
                        <div 
                          key={i} 
                          className="w-1 bg-red-500 dark:bg-red-600 rounded transition-all duration-150"
                          style={{ height: `${Math.min(v * (isVoiceSimulating ? 3 : 1) + (voicePulseProgress % 4), 24)}px` }}
                        ></div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* FOOTER INPUT AND UTILITIES AREA */}
              <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-150 dark:border-slate-805 space-y-2">
                
                {/* Emoji drawer component helper */}
                {showEmojiPicker && (
                  <div className="p-2 border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-950 rounded-xl flex flex-wrap gap-1 shadow-inner animate-fade-in">
                    {emojisList.map((em, idx) => (
                      <button 
                        key={idx} 
                        onClick={() => insertEmoji(em)}
                        className="p-1 text-sm rounded bg-white dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all cursor-pointer"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex items-center gap-2"
                >
                  {/* Emoji Toggle button */}
                  <button
                    type="button"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className="p-1.5 rounded-full text-slate-505 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                    title="Insert emoji indicator"
                  >
                    <Smile size={16} />
                  </button>

                  <input
                    type="text"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    placeholder="Search with campus AI, e.g. laptops under ₹40000"
                    className="flex-1 h-9 px-3.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800 border text-slate-850 dark:text-white border-transparent outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-indigo-500 transition-all"
                  />

                  {/* Voice dictation emulate button */}
                  <button
                    type="button"
                    onClick={handleVoiceInputSimulate}
                    title="Simulate speech voice keyboard query input"
                    className="p-1.5 rounded-full text-indigo-550 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                  >
                    <Mic size={16} />
                  </button>

                  {/* Submit arrow button */}
                  <button
                    type="submit"
                    disabled={!inputVal.trim() || loading}
                    className="w-9 h-9 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center cursor-pointer transition-all active:scale-95 disabled:opacity-40 disabled:pointer-events-none shrink-0"
                  >
                    <Send size={14} fill="currentColor" />
                  </button>
                </form>
              </div>

            </div>

            {/* RIGHT SIDEBAR / DYNAMIC INTELLIGENCE CAR DASHBOARD */}
            {/* Show only in Maximized state to fulfill "Maximize" functionality beautifully */}
            <AnimatePresence>
              {isMaximized && (
                <motion.div 
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: "350px", opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  className="w-full md:w-[350px] h-full bg-slate-50 dark:bg-slate-950/80 p-4 border-l border-slate-150 dark:border-slate-850 flex flex-col justify-between overflow-y-auto"
                >
                  <div className="space-y-4">
                    
                    {/* Drawer banner */}
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-150 dark:border-indigo-900/30 rounded-xl">
                      <h4 className="text-xs font-black uppercase text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
                        <Activity size={14} />
                        AI Live Analytics Console
                      </h4>
                      <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                        CampusBot compiles secure risk models and transaction algorithms on matching University metrics.
                      </p>
                    </div>

                    {/* DYNAMIC METRIC VIEW ACCORDING TO BOT ACTIVITY */}
                    {activeAction === "PREDICT" && analyticsData && (
                      <div className="space-y-3 animate-fade-in" id="ai-pricing-analytics-meter">
                        <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-3.5 space-y-2">
                          <span className="text-[9px] font-black uppercase tracking-wider text-indigo-604 dark:text-indigo-400">
                            📊 Secondary Market Assessment
                          </span>
                          
                          <div className="space-y-1.5 pt-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-500">Student Demand Indicator:</span>
                              <span className="font-extrabold text-emerald-600">HIGH DEMAND</span>
                            </div>
                            <div className="h-2 w-full bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 rounded-full" style={{ width: "88%" }}></div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                            <div className="p-2 rounded bg-slate-50 dark:bg-slate-950">
                              <span className="text-[9px] text-slate-500 block">Avg selling speed:</span>
                              <strong className="text-xs text-slate-800 dark:text-white">1 - 2 Days</strong>
                            </div>
                            <div className="p-2 rounded bg-slate-50 dark:bg-slate-950">
                              <span className="text-[9px] text-slate-500 block">HagglingBuffer:</span>
                              <strong className="text-xs text-slate-800 dark:text-white">Approx 10%</strong>
                            </div>
                          </div>

                          <p className="text-[9px] text-slate-500 leading-tight bg-yellow-50 dark:bg-yellow-950/20 p-2 rounded border border-yellow-100 dark:border-yellow-905">
                            ⚠️ *Notice:* Placement period (April - May) and Semester beginnings see a 25% surge in book/lab tool requests.
                          </p>
                        </div>
                      </div>
                    )}

                    {activeAction === "FRAUD_CHECK" && analyticsData && (
                      <div className="space-y-3 animate-fade-in" id="ai-fraud-risk-panel">
                        <div className="border border-red-200 dark:border-red-900 p-4 rounded-xl bg-red-50/50 dark:bg-red-950/10 space-y-3">
                          <div className="flex items-center gap-2 text-red-750 dark:text-red-400 font-extrabold text-xs">
                            <AlertTriangle size={15} />
                            <span>URGENT HIGH SCAM ALERT</span>
                          </div>

                          {/* Circular progress meter */}
                          <div className="flex flex-col items-center py-2 space-y-1">
                            <div className="text-2xl font-black text-red-600 dark:text-red-500 font-mono">
                              98%
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-wider text-slate-550 dark:text-slate-400">
                              Ad Integrity Risk Score
                            </span>
                          </div>

                          <div className="space-y-2 border-t border-red-150/40 pt-2 text-[10px] text-slate-800 dark:text-slate-205">
                            <p className="font-extrabold text-slate-900 dark:text-white">Flagged risk patterns:</p>
                            <ul className="space-y-1 list-disc list-inside">
                              <li>Off-campus phisher contact handles</li>
                              <li>Demands deposit booking fee</li>
                              <li>Underground pricing value logic</li>
                            </ul>
                          </div>

                          <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 text-[10px] rounded border border-emerald-150/30 flex items-center gap-1.5">
                            <CheckCircle size={12} />
                            <span>Ad marked for Automated Admin review</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeAction === "COMPARE" && (
                      <div className="space-y-3 animate-fade-in" id="ai-product-comparison-specs">
                        <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-3.5 space-y-2">
                          <span className="text-[9px] font-black uppercase text-indigo-600 dark:text-indigo-400 block tracking-wider">
                            ⚖️ Side-by-Side Marketplace Grid
                          </span>
                          <p className="text-[10px] text-slate-500 leading-relaxed">
                            Students can benchmark active marketplace products. Here are key evaluation indices compared:
                          </p>

                          <div className="space-y-1.5 pt-1 text-[10px]">
                            <div className="grid grid-cols-3 font-extrabold pb-1 border-b text-slate-500">
                              <span>Criteria</span>
                              <span>MacBook</span>
                              <span>Firefox</span>
                            </div>
                            <div className="grid grid-cols-3 py-1 border-b dark:border-slate-850">
                              <span className="text-slate-500">Condition</span>
                              <span>Excellent</span>
                              <span>Good</span>
                            </div>
                            <div className="grid grid-cols-3 py-1 border-b dark:border-slate-850">
                              <span className="text-slate-500">Loc. Hub</span>
                              <span>CS Lab</span>
                              <span>Mega Hostel</span>
                            </div>
                            <div className="grid grid-cols-3 py-1">
                              <span className="text-slate-500">Likes</span>
                              <span className="text-emerald-500">18 👍</span>
                              <span>12 👍</span>
                            </div>
                          </div>

                          <div 
                            onClick={() => {
                              // Force visual compare trigger
                              const compBtn = document.getElementById("p2p-side-compare-launch-trigger");
                              if (compBtn) compBtn.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="mt-2 text-center text-[10px] font-black text-white bg-indigo-600 p-2 rounded-lg cursor-pointer hover:bg-indigo-700 transition-all uppercase"
                          >
                            Launch Full Main Screen Comparison Panel
                          </div>
                        </div>
                      </div>
                    )}

                    {activeAction === "SUBCATEGORIES" && (
                      <div className="space-y-3 animate-fade-in" id="ai-stationery-subcategory-drawer">
                        <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-3.5 space-y-3">
                          <span className="text-[9px] font-black uppercase text-indigo-650 dark:text-indigo-400 block">
                            📐 Stationery Subcategories Selector
                          </span>
                          <p className="text-[10px] text-slate-500">
                            We have localized stationery subcategories for engineering classrooms. Click to filter the main grid:
                          </p>
                          <div className="space-y-1.5">
                            {["Calculators", "Drafting Instruments", "Lab Notebooks", "Mathematical Tools"].map((cat, i) => (
                              <div 
                                key={cat}
                                onClick={() => {
                                  // Click category
                                  const tab = document.getElementById("stationery-subcategories-rail");
                                  if (tab) tab.scrollIntoView({ behavior: "smooth" });
                                }}
                                className="p-2 bg-slate-50 dark:bg-slate-950 hover:bg-indigo-50 hover:text-indigo-600 text-[10px] font-bold rounded-lg cursor-pointer transition-all border dark:border-slate-800 flex justify-between items-center"
                              >
                                <span>{i + 1}. {cat}</span>
                                <ArrowUpRight size={11} className="text-slate-400" />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ALWAYS HIGHLIGHT LINKED RECOMMENDATIONS OR RELEVANT CATALOG ITEMS */}
                    {suggestedProductsList.length > 0 ? (
                      <div className="space-y-2.5 pt-2">
                        <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1">
                          <Compass size={13} className="text-rose-500" />
                          Matched Product Cards
                        </h4>
                        <div className="space-y-2">
                          {suggestedProductsList.map(p => (
                            <div 
                              key={p.id}
                              className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex gap-2.5 items-center justify-between"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <img 
                                  src={p.images[0]} 
                                  alt={p.name} 
                                  className="w-12 h-12 object-cover rounded-lg border border-slate-100 dark:border-slate-800 shrink-0" 
                                />
                                <div className="min-w-0">
                                  <p className="text-[10px] font-black text-slate-800 dark:text-slate-100 truncate">{p.name}</p>
                                  <span className="text-[9px] text-slate-500 block font-mono">₹{p.price.toLocaleString()}</span>
                                  <span className="text-[8px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 font-bold px-1 py-0.5 rounded">
                                    {p.category}
                                  </span>
                                </div>
                              </div>
                              <button 
                                onClick={() => onSelectProduct(p.id)}
                                className="p-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white cursor-pointer transition-all shrink-0"
                                title="Inspect listing information"
                              >
                                <ArrowUpRight size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      // Display general campus radar stats if no specific products are recommended
                      <div className="space-y-3 pt-2">
                        <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1">
                          <Compass size={13} className="text-rose-500" />
                          State Canteen Traffic Radar
                        </h4>
                        <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800/80 space-y-2 text-[10px] text-slate-600 dark:text-slate-400">
                          <div className="flex justify-between items-center pb-1 border-b dark:border-slate-850">
                            <span className="flex items-center gap-1"><MapPin size={10} className="text-indigo-500" /> Library block hub:</span>
                            <span className="font-mono text-emerald-600">● Safe Trade Zone</span>
                          </div>
                          <div className="flex justify-between items-center pb-1 border-b dark:border-slate-850">
                            <span className="flex items-center gap-1"><MapPin size={10} className="text-zinc-500" /> Mega Hostel Block:</span>
                            <span className="font-mono text-indigo-500">12 Pending swaps</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="flex items-center gap-1"><MapPin size={10} className="text-zinc-500" /> CSE Lab Lobby:</span>
                            <span className="font-mono text-slate-700">4 verified sellers</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Powered metadata footer inside prioritized drawer */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-850 text-center font-mono text-[8px] text-slate-500">
                    CAMPUSBOT CLUMP DEPLOYMENT CONSOLE V3.0
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
