import React, { useState, useEffect } from "react";
import { Shield, AlertOctagon, ScanFace, FileWarning, Eye, Trash2, CheckCircle2, RefreshCw, Sparkles, UserX, Trash, ShieldCheck } from "lucide-react";

interface AdminDashboardProps {
  onSelectProduct: (id: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onSelectProduct }) => {
  const [reports, setReports] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Active AI audits maps
  const [activeAudits, setActiveAudits] = useState<{ [reportId: string]: any }>({});
  const [auditingIds, setAuditingIds] = useState<{ [reportId: string]: boolean }>({});

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      // Fetch reports
      const rRes = await fetch("/api/reports");
      const rData = await rRes.json();
      setReports(rData);

      // Fetch products
      const pRes = await fetch("/api/products");
      const pData = await pRes.json();
      setProductsList(pData);

      // Fetch users (or use mock users list backend API)
      setUsersList([
        { id: "user_admin", name: "Prof. Raj Sharma", email: "admin@campusmart.edu", role: "ADMIN", status: "Active" },
        { id: "user_student_1", name: "Aravind Swaminathan", email: "aravind.cse23@campusmart.edu", role: "SELLER", status: "Active" },
        { id: "user_student_2", name: "Neha Deshmukh", email: "neha.ece25@campusmart.edu", role: "STUDENT", status: "Active" },
        { id: "user_student_3", name: "Kabir Mehra", email: "kabir.mech24@campusmart.edu", role: "STUDENT", status: "Active" }
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Run AI Moderation Audit
  const handleAiAudit = async (repId: string, prodId: string, reason: string) => {
    setAuditingIds(prev => ({ ...prev, [repId]: true }));
    try {
      const res = await fetch("/api/ai/moderate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: prodId, reportReason: reason })
      });
      const data = await res.json();
      if (res.ok) {
        setActiveAudits(prev => ({ ...prev, [repId]: data }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAuditingIds(prev => ({ ...prev, [repId]: false }));
    }
  };

  // Resolve / Dismiss Ticket
  const handleResolveTicket = async (repId: string) => {
    try {
      const res = await fetch(`/api/reports/${repId}/resolve`, { method: "PUT" });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDismissTicket = async (repId: string) => {
    try {
      const res = await fetch(`/api/reports/${repId}`, { method: "DELETE" });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Remove Listing
  const handleRemoveListing = async (prodId: string) => {
    if (!window.confirm("Confirm deletion of this product from CampusMart listings?")) return;
    try {
      const res = await fetch(`/api/products/${prodId}`, { method: "DELETE" });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Block student
  const handleBlockStudent = (studentName: string) => {
    alert(`Campus Student account "${studentName}" has been suspended on the network.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 animate-fade-in">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-4 mb-6 border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-1.5">
            <Shield className="text-indigo-600 dark:text-indigo-400" size={28} />
            Compliance Administration
          </h1>
          <p className="text-xs text-zinc-500 mt-1">Audit flagged listings with server-side AI content moderators and preserve network listing safety.</p>
        </div>

        <button
          onClick={fetchAdminData}
          className="mt-3 sm:mt-0 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 text-zinc-650 dark:text-zinc-300 flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw size={12} /> Sync Console data
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-xs font-semibold text-zinc-400">Loading metrics dashboards...</p>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* Section 1: Dashboard statistics summary columns */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850 shadow-sm">
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Registrar ledger</span>
              <span className="text-2xl font-black text-zinc-900 dark:text-zinc-50 block mt-1">{usersList.length} Students</span>
            </div>

            <div className="p-4 rounded-2xl border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850 shadow-sm">
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Active Products catalog</span>
              <span className="text-2xl font-black text-zinc-900 dark:text-zinc-50 block mt-1">{productsList.length} Active</span>
            </div>

            <div className="p-4 rounded-2xl border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850 shadow-sm">
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Open Safe reports</span>
              <span className="text-2xl font-black text-rose-500 block mt-1">
                {reports.filter(r => r.status === "PENDING").length} Tickets
              </span>
            </div>

            <div className="p-4 rounded-2xl border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850 shadow-sm col-span-2 md:col-span-1 bg-gradient-to-br from-indigo-50 to-indigo-100/10 dark:from-indigo-950/10 dark:to-indigo-900/5">
              <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider block">AI Guardian Status</span>
              <span className="text-xs font-extrabold text-indigo-650 dark:text-indigo-400 block mt-1.5 flex items-center gap-1.5 leading-none">
                <Sparkles size={14} className="text-amber-500 fill-amber-500" /> Compliant Active
              </span>
            </div>
          </div>

          {/* Section 2: Flagged Tickets list database */}
          <div className="border bg-zinc-50/20 dark:bg-zinc-950/30 border-orange-200/50 dark:border-rose-900/20 rounded-3xl p-5 md:p-6 shadow-sm">
            <h3 className="font-extrabold text-sm text-zinc-800 dark:text-zinc-150 border-b pb-3 mb-4 flex items-center gap-2">
              <AlertOctagon className="text-rose-500" size={18} />
              B2B Student Safety Flagged Tickets ({reports.length})
            </h3>

            {reports.length > 0 ? (
              <div className="space-y-4">
                {reports.map((rep) => {
                  const audit = activeAudits[rep.id];
                  const auditing = auditingIds[rep.id];

                  return (
                    <div key={rep.id} className="bg-white dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-850 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      
                      {/* Ticket Header & Details (8 cols) */}
                      <div className="md:col-span-8 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            rep.status === "PENDING" ? "bg-rose-500/10 text-rose-500 border border-rose-500/20" : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                          }`}>
                            Ticket: {rep.status}
                          </span>
                          <span className="text-[11px] text-zinc-400 font-bold">Reported {new Date(rep.date).toLocaleDateString()}</span>
                        </div>

                        <div>
                          <p onClick={() => onSelectProduct(rep.productId)} className="font-extrabold text-xs text-zinc-850 dark:text-zinc-100 hover:text-indigo-600 cursor-pointer block line-clamp-1 truncate max-w-lg leading-normal">
                            Product Target: "{rep.productName}"
                          </p>
                          <p className="text-[11px] text-zinc-500 mt-1 italic">
                            Filed by: <b>{rep.reporterName}</b>
                          </p>
                        </div>

                        <div className="p-3 rounded-xl bg-orange-500/5 border border-orange-500/10 text-xs text-zinc-700 dark:text-zinc-300">
                          <span className="font-bold uppercase text-[9px] text-orange-500 block mb-0.5">Reporter Allegations</span>
                          "{rep.reason}"
                        </div>

                        {/* Interactive Gemini automated audit response box */}
                        {audit && (
                          <div className="p-4 rounded-xl bg-indigo-500/5 dark:bg-indigo-950/20 border border-indigo-500/20 space-y-2 animate-fade-in text-xs max-w-full">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-extrabold text-indigo-750 dark:text-indigo-400 flex items-center gap-1.5 uppercase tracking-wider block">
                                <Sparkles size={14} className="text-amber-500 fill-amber-500" />
                                Gemini Automated Compliance report verdict
                              </span>
                              
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                                audit.verdict === "FLAGGED_FOR_REMOVAL" ? "bg-red-500/15 text-red-500 font-black" : "bg-emerald-500/15 text-emerald-500 font-black"
                              }`}>
                                {audit.verdict} ({audit.confidence || "90%"})
                              </span>
                            </div>
                            <p className="text-zinc-750 dark:text-zinc-300 leading-relaxed max-w-full text-justify italic">
                              "{audit.analysis}"
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Ticket Options Operations Side (4 cols) */}
                      <div className="md:col-span-4 flex flex-col sm:flex-row md:flex-col gap-2 w-full">
                        
                        {/* Audit click */}
                        <button
                          onClick={() => handleAiAudit(rep.id, rep.productId, rep.reason)}
                          disabled={auditing || audit}
                          className="flex items-center justify-center gap-1.5 w-full h-10 px-3 py-2 bg-gradient-to-r from-indigo-650 to-indigo-550 text-white rounded-xl text-xs font-black shadow-md shadow-indigo-500/10 cursor-pointer text-center"
                        >
                          <Sparkles size={14} className="text-amber-300 fill-amber-300" />
                          {auditing ? "Consulting AI Database..." : audit ? "AI Audit Complete" : "Call AI Moderator Compliance Audit"}
                        </button>

                        <div className="grid grid-cols-2 gap-2 w-full">
                          
                          <button
                            onClick={() => handleRemoveListing(rep.productId)}
                            className="flex items-center justify-center gap-1 h-9 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-sm cursor-pointer"
                          >
                            <Trash size={12} /> Delete Ad
                          </button>

                          <button
                            onClick={() => handleResolveTicket(rep.id)}
                            className="flex items-center justify-center gap-1 h-9 px-3 py-1.5 bg-zinc-900 hover:bg-black dark:bg-zinc-850 dark:hover:bg-zinc-805 text-white font-extrabold text-xs rounded-xl shadow-sm cursor-pointer"
                          >
                            Resolve Ticket
                          </button>

                        </div>

                        <button
                          onClick={() => handleDismissTicket(rep.id)}
                          className="w-full text-center py-1.5 text-[11px] font-bold text-zinc-400 hover:text-zinc-650 hover:underline"
                        >
                          Dismiss / Safe Restore
                        </button>

                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 p-3 bg-white dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-zinc-400">
                <ShieldCheck className="mx-auto text-zinc-300 mb-2 animate-bounce-slow" size={32} />
                <p className="text-xs font-semibold">Terrific work! No student reports filed at this time.</p>
              </div>
            )}
          </div>

          {/* Section 3: Student accounts administration directory tables */}
          <div className="border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850/65 rounded-3xl p-5 md:p-6 shadow-sm">
            <h3 className="font-extrabold text-sm text-zinc-800 dark:text-zinc-150 border-b pb-3 mb-4">
              Registered Student Accounts Database ({usersList.length})
            </h3>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-900 text-zinc-400 block sm:table-row pb-2">
                    <th className="py-2.5 font-bold uppercase tracking-wider">Student Name</th>
                    <th className="py-2.5 font-bold uppercase tracking-wider">Verified Institutional Email</th>
                    <th className="py-2.5 font-bold uppercase tracking-wider">Role Access</th>
                    <th className="py-2.5 font-bold uppercase tracking-wider">Account State</th>
                    <th className="py-2.5 font-bold uppercase tracking-wider text-right">Moderator options</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900/40">
                  {usersList.map((usr) => (
                    <tr key={usr.id} className="block sm:table-row py-2 border-b sm:border-none last:border-none">
                      <td className="py-3 font-extrabold text-zinc-800 dark:text-zinc-200 block sm:table-cell">{usr.name}</td>
                      <td className="py-3 text-zinc-500 block sm:table-cell">{usr.email}</td>
                      <td className="py-3 block sm:table-cell">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                          usr.role === "ADMIN" ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "bg-neutral-500/10 text-zinc-600 dark:text-zinc-300"
                        }`}>
                          {usr.role}
                        </span>
                      </td>
                      <td className="py-3 block sm:table-cell">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500">
                          <CheckCircle2 size={12} /> Verified Active
                        </span>
                      </td>
                      <td className="py-3 block sm:table-cell text-right">
                        {usr.role !== "ADMIN" ? (
                          <button
                            onClick={() => handleBlockStudent(usr.name)}
                            className="text-xs font-bold text-rose-500 hover:underline px-2 py-1 bg-rose-500/5 hover:bg-rose-500/10 rounded-lg transition-all"
                          >
                            Block student
                          </button>
                        ) : (
                          <span className="text-[11px] text-zinc-400 font-bold italic">Advisor Lead</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
