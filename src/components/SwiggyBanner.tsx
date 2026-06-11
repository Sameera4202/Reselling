import React, { useState, useEffect } from "react";
import { Bell, Flame, MessageSquare, Tag, Handshake, ShieldCheck, X } from "lucide-react";

interface AlertItem {
  id: string;
  type: "deal" | "message" | "price" | "handover";
  title: string;
  body: string;
  time: string;
}

const PRESET_MOCK_ALERTS: AlertItem[] = [
  {
    id: "alert_1",
    type: "price",
    title: "📉 PRICE DROP FLASH DECEIT!",
    body: "Price dropped Rs. 3,000 on MacBook Air M1 by Aravind! Watchers notified.",
    time: "Just now"
  },
  {
    id: "alert_2",
    type: "message",
    title: "💬 PEER BARGAIN MESSAGE RECEIVED",
    body: "Kabir: 'Hey, I can meet at the library to exchange the Firefox bicycle today'",
    time: "2 mins ago"
  },
  {
    id: "alert_3",
    type: "deal",
    title: "🔥 POPULAR DEMAND ON CAMPUS",
    body: "Casio Scientific Calculatorfx-991EX got 31 wishlist tags today!",
    time: "10 mins ago"
  },
  {
    id: "alert_4",
    type: "handover",
    title: "🤝 VERIFIED TRANS-ACTION COMPLETED",
    body: "Neha Swapped engineering textbooks for drafting boards under lobby CC guard.",
    time: "1 hour ago"
  }
];

export const SwiggyBanner: React.FC = () => {
  const [activeAlert, setActiveAlert] = useState<AlertItem | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  // Periodically cycle and raise a dynamic Swiggy notification alert to make the portal feel incredibly live
  useEffect(() => {
    // Show first alert after 4 seconds
    const timer1 = setTimeout(() => {
      setActiveAlert(PRESET_MOCK_ALERTS[0]);
    }, 4000);

    // Show message alert after 20 seconds
    const timer2 = setTimeout(() => {
      setActiveAlert(PRESET_MOCK_ALERTS[1]);
    }, 20000);

    // Show popularity notification after 40 seconds
    const timer3 = setTimeout(() => {
      setActiveAlert(PRESET_MOCK_ALERTS[2]);
    }, 40000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  const getAlertIcon = (type: AlertItem["type"]) => {
    switch (type) {
      case "deal":
        return (
          <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/10">
            <Flame size={14} className="animate-pulse" />
          </div>
        );
      case "message":
        return (
          <div className="w-8 h-8 rounded-full bg-indigo-505/10 text-indigo-500 flex items-center justify-center border border-indigo-500/10">
            <MessageSquare size={14} />
          </div>
        );
      case "price":
        return (
          <div className="w-8 h-8 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-505/10">
            <Tag size={12} />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-full bg-emerald-505/10 text-emerald-500 flex items-center justify-center border border-emerald-505/10">
            <Handshake size={14} />
          </div>
        );
    }
  };

  return (
    <div className="fixed top-18 right-5 z-100 flex flex-col items-end gap-3.5" id="swiggy-style-notifications">
      {/* 1. Push notification banner popup window */}
      {activeAlert && !dismissedIds.includes(activeAlert.id) && (
        <div className="w-78 sm:w-82 p-3.5 bg-slate-900/95 dark:bg-black/95 text-white rounded-xl shadow-2xl border border-indigo-500/20 backdrop-blur-sm flex items-start gap-3 animate-slide-in relative">
          {getAlertIcon(activeAlert.type)}

          <div className="flex-1 min-w-0 pr-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400 font-mono">
              {activeAlert.title}
            </h4>
            <p className="text-xs text-slate-100 font-medium leading-relaxed mt-1">
              {activeAlert.body}
            </p>
            <span className="text-[8px] text-slate-400 font-mono block mt-1.5 uppercase tracking-wider">
              {activeAlert.time} • SWIGGY TELEMETRY ALERT
            </span>
          </div>

          <button
            onClick={() => {
              setDismissedIds(prev => [...prev, activeAlert.id]);
              setActiveAlert(null);
            }}
            className="absolute top-2.5 right-2 rounded p-1 text-slate-450 hover:bg-white/10 hover:text-white cursor-pointer transition-all"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* 2. Mini bell status summary for alert logs history */}
      <div className="relative">
        <button
          onClick={() => setHistoryOpen(!historyOpen)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805 hover:border-indigo-505 rounded-full text-[10px] text-slate-655 dark:text-slate-205 font-bold cursor-pointer shadow-sm active:scale-95 transition-all"
        >
          <Bell size={13} className="text-indigo-600 dark:text-indigo-400" />
          <span>Alert Logs ({PRESET_MOCK_ALERTS.length})</span>
          <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
        </button>

        {historyOpen && (
          <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden py-1 text-xs text-slate-800 dark:text-slate-200 animate-fade-in z-100">
            <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950 font-black">
              <span className="uppercase text-[10px] text-slate-505 dark:text-slate-405 font-mono">Active Campus Alerts</span>
              <button onClick={() => setHistoryOpen(false)} className="text-slate-400 hover:text-white cursor-pointer"><X size={12} /></button>
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-805/80 font-sans">
              {PRESET_MOCK_ALERTS.map((alert) => (
                <div key={alert.id} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-850/40 flex gap-2.5 items-start">
                  <span className="mt-0.5">{getAlertIcon(alert.type)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-extrabold uppercase text-indigo-600 dark:text-indigo-400 tracking-wider leading-none">{alert.title}</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-snug">{alert.body}</p>
                    <span className="text-[8px] text-slate-400 font-mono block mt-1 uppercase">{alert.time}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-2 border-t border-slate-100 dark:border-slate-800 text-center bg-slate-50 dark:bg-slate-950">
              <span className="text-[9px] text-slate-400 tracking-wider font-mono uppercase">Lobby Radar Monitor Active</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
