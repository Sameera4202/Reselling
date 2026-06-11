import React, { useState } from "react";
import { Play, Flame, CheckCircle, Eye, Handshake, DollarSign, X } from "lucide-react";

interface Story {
  id: string;
  studentName: string;
  avatar: string;
  major: string;
  type: "deal" | "handover" | "alert";
  title: string;
  image: string;
  description: string;
  views: number;
}

const STATS_STORIES: Story[] = [
  {
    id: "story_1",
    studentName: "Aravind Swaminathan",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&auto=format&fit=crop&q=80",
    major: "CSE Final Year",
    type: "handover",
    title: "Priscilla's Textbook Handover Successful!",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80",
    description: "Successfully handed over first-year core Physics & Chemistry textbooks to Neha at the Main Canteen! Friendly exchange and secure instant trade completed.",
    views: 142
  },
  {
    id: "story_2",
    studentName: "Neha Deshmukh",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
    major: "ECE 2nd Year",
    type: "deal",
    title: "Scientific Calculator 60% OFF Flash Sale!",
    image: "https://images.unsplash.com/photo-1626242686866-e8220bc0c634?w=600&auto=format&fit=crop&q=80",
    description: "Casio fx-991EX ClassWiz in mint condition is up for grabs! Only Rs. 950. Moving to a higher semester, perfect for midterm maths. High-demand alert!",
    views: 310
  },
  {
    id: "story_3",
    studentName: "Kabir Mehra",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    major: "Mechanical 3rd Year",
    type: "handover",
    title: "Gear Cycle commute upgrade completed",
    image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600&auto=format&fit=crop&q=80",
    description: "Sold the Firefox hybrid gear cycle to a first-year mechanical student. Saved them 15 mins daily walk back to the Mega Hostel Block!",
    views: 89
  },
  {
    id: "story_4",
    studentName: "Prof. Raj Sharma",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80",
    major: "Faculty Advisor",
    type: "alert",
    title: "Campus Safety & Verified Trade Lobby",
    image: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&auto=format&fit=crop&q=80",
    description: "Reminder to all Student users: Prefer meeting only at the Main Canteen Secure Lobby under full CCTV surveillance. Avoid off-campus transactions and wire transfers.",
    views: 450
  }
];

export const ReelsStories: React.FC = () => {
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);

  const getTypeIcon = (type: Story["type"]) => {
    switch (type) {
      case "deal":
        return <Flame size={12} className="text-amber-500 fill-amber-500" />;
      case "handover":
        return <Handshake size={12} className="text-emerald-500" />;
      default:
        return <CheckCircle size={12} className="text-indigo-500" />;
    }
  };

  const getTypeStyle = (type: Story["type"]) => {
    switch (type) {
      case "deal":
        return "border-amber-505 dark:border-amber-400 ring-amber-500/30";
      case "handover":
        return "border-emerald-505 dark:border-emerald-400 ring-emerald-500/30";
      default:
        return "border-indigo-605 dark:border-indigo-400 ring-indigo-500/30";
    }
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs" id="campus-stories-reel">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-black uppercase text-slate-800 dark:text-slate-200 tracking-wider flex items-center gap-1.5 leading-none">
          <Play size={13} className="text-indigo-600 dark:text-indigo-400 fill-indigo-600 dark:fill-indigo-400" />
          Campus Mart Stories & handovers
        </h3>
        <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded cursor-pointer animate-pulse uppercase">
          Live Handover Feeds
        </span>
      </div>

      {/* Stories Circular Row */}
      <div className="flex items-center space-x-4 overflow-x-auto no-scrollbar py-1">
        {STATS_STORIES.map((story) => (
          <button
            key={story.id}
            onClick={() => setSelectedStory(story)}
            className="flex flex-col items-center shrink-0 focus:outline-none focus:ring-0 group cursor-pointer"
          >
            <div className={`relative p-0.5 rounded-full border-2 bg-white dark:bg-slate-950 transition-transform group-hover:scale-105 duration-200 ${getTypeStyle(story.type)}`}>
              <img
                src={story.avatar}
                alt={story.studentName}
                className="w-13 h-13 rounded-full object-cover border border-slate-100 dark:border-slate-800"
                referrerPolicy="no-referrer"
              />
              <span className="absolute -bottom-1 -right-1 bg-slate-900 dark:bg-slate-800 text-white rounded-full p-1 border border-white dark:border-slate-950 flex items-center justify-center">
                {getTypeIcon(story.type)}
              </span>
            </div>
            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-350 mt-1.5 max-w-[70px] truncate text-center">
              {story.studentName.split(" ")[0]}
            </span>
            <span className="text-[8px] text-slate-400 font-mono scale-90">
              {story.type === "deal" ? "Bargain" : story.type === "handover" ? "Trade" : "Admin"}
            </span>
          </button>
        ))}
      </div>

      {/* Fullscreen Story Preview Modal */}
      {selectedStory && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-sm overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col h-[520px]">
            {/* Top Bar Indicators */}
            <div className="absolute top-0 inset-x-0 h-1 bg-slate-800/40 z-20 flex px-2 gap-1 py-1">
              <div className="flex-1 h-1 rounded-full bg-indigo-505 animate-grow-width duration-[5000ms]"></div>
            </div>

            {/* Story Header */}
            <div className="p-3 bg-gradient-to-b from-black/80 to-transparent absolute top-0 inset-x-0 z-10 flex items-center justify-between text-white">
              <div className="flex items-center space-x-2">
                <img
                  src={selectedStory.avatar}
                  alt={selectedStory.studentName}
                  className="w-8 h-8 rounded-full border border-slate-705 object-cover"
                />
                <div>
                  <h4 className="text-xs font-black">{selectedStory.studentName}</h4>
                  <p className="text-[9px] text-slate-300 font-mono">{selectedStory.major}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-[9px] font-bold bg-slate-900/60 backdrop-blur-xs px-2 py-0.5 rounded text-indigo-400 border border-indigo-505/20 flex items-center gap-1">
                  {getTypeIcon(selectedStory.type)} {selectedStory.type.toUpperCase()}
                </span>
                <button
                  onClick={() => setSelectedStory(null)}
                  className="p-1 rounded-full bg-black/40 hover:bg-black/60 text-white cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Main Rich Media */}
            <div className="flex-1 w-full bg-slate-950 relative overflow-hidden flex items-center justify-center">
              <img
                src={selectedStory.image}
                alt={selectedStory.title}
                className="w-full h-full object-cover opacity-85"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/30"></div>
            </div>

            {/* Bottom Content Description Panel */}
            <div className="p-5 bg-slate-950 space-y-2 text-white">
              <h3 className="text-sm font-black text-indigo-305 tracking-tight">
                {selectedStory.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {selectedStory.description}
              </p>

              <div className="flex items-center justify-between border-t border-slate-900/50 pt-3 text-[10px] text-slate-400 font-mono">
                <span className="flex items-center gap-1">
                  <Eye size={12} /> {selectedStory.views} students viewed
                </span>
                <span className="font-extrabold text-emerald-400">
                  {selectedStory.type === "handover" ? "🤝 SECURE ESCROW LOBBYED" : "🎉 LIVE CAMPUS ALERT"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
