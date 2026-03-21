import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  MessageSquare, 
  User, 
  Zap,
  ArrowRight,
  ExternalLink,
  Mail,
  Share2,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAIApprovals, updateAIApprovalStatus } from '../../utils/db';

export default function ApprovalsList() {
  const [approvals, setApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApproval, setSelectedApproval] = useState<any>(null);

  useEffect(() => {
    fetchApprovals();
  }, []);

  const fetchApprovals = async () => {
    const data = await getAIApprovals();
    setApprovals(data);
    setLoading(false);
  };

  const handleStatusUpdate = async (id: string, status: 'approved' | 'rejected') => {
    await updateAIApprovalStatus(id, status);
    setSelectedApproval(null);
    await fetchApprovals();
  };

  const getTypeIcon = (type: string) => {
    if (!type) return <FileText className="w-5 h-5" />;
    if (type.includes('Email')) return <Mail className="w-5 h-5" />;
    if (type.includes('Social')) return <Share2 className="w-5 h-5" />;
    if (type.includes('Financial')) return <Zap className="w-5 h-5" />;
    return <FileText className="w-5 h-5" />;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="text-lg font-black text-slate-900">משימות הממתינות לאישור אנושי</h3>
          <span className="bg-amber-100 text-amber-600 px-3 py-1 rounded-full text-xs font-black">
            {approvals.filter(a => a.status === 'pending').length} משימות פתוחות
          </span>
        </div>

        <div className="divide-y divide-slate-50">
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : approvals.map((approval) => (
            <div key={approval.id} className="p-6 hover:bg-slate-50 transition-colors flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  approval.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                }`}>
                  {getTypeIcon(approval.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-black text-slate-900">{approval.type}</h4>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">• {approval.agent}</span>
                  </div>
                  <p className="text-sm text-slate-500 font-medium">{approval.summary}</p>
                </div>
              </div>

              <div className="flex items-center gap-8">
                <div className="text-right hidden md:block">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">תאריך בקשה</p>
                  <p className="text-sm font-bold text-slate-700">{approval.date}</p>
                </div>

                <div className="flex items-center gap-2">
                  {approval.status === 'pending' ? (
                    <>
                      <button 
                        onClick={() => setSelectedApproval(approval)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black hover:bg-blue-700 transition shadow-lg shadow-blue-200"
                      >
                        בדוק ואשר
                      </button>
                      <button 
                        onClick={() => handleStatusUpdate(approval.id, 'rejected')}
                        className="p-2 hover:bg-red-50 text-red-400 rounded-xl transition"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    </>
                  ) : (
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                      approval.status === 'approved' ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50'
                    }`}>
                      {approval.status === 'approved' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      <span className="text-xs font-black uppercase">
                        {approval.status === 'approved' ? 'אושר' : 'נדחה'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Approval Details Modal */}
      <AnimatePresence>
        {selectedApproval && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedApproval(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            ></motion.div>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl relative z-10 overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900">פרטי אישור ביצוע</h3>
                    <p className="text-slate-500 font-bold">{selectedApproval.type}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedApproval(null)}
                  className="p-2 hover:bg-slate-200 rounded-xl transition text-slate-400"
                >
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">תקציר הפעולה</h4>
                  <p className="font-bold text-slate-900 text-lg leading-relaxed">{selectedApproval.summary}</p>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">סוכן מבקש</h4>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                        <User className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-slate-700">{selectedApproval.agent}</span>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">רמת סיכון</h4>
                    <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-600 text-xs font-black uppercase">בינונית</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">הערות הסוכן</h4>
                  <div className="bg-blue-50 p-4 rounded-xl text-sm font-medium text-blue-800 border border-blue-100">
                    "הקמפיין מוכן לשליחה. כל הקישורים נבדקו ונמצאו תקינים. התוכן עבר הגהה ע"י סוכן ה-HR."
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-between gap-4">
                <button 
                  onClick={() => handleStatusUpdate(selectedApproval.id, 'rejected')}
                  className="px-6 py-3 rounded-xl font-bold text-red-600 hover:bg-red-50 transition flex items-center gap-2"
                >
                  <XCircle className="w-5 h-5" />
                  דחה פעולה
                </button>
                <div className="flex gap-3">
                  <button className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition">ערוך תוכן</button>
                  <button 
                    onClick={() => handleStatusUpdate(selectedApproval.id, 'approved')}
                    className="px-8 py-3 rounded-xl font-black bg-emerald-600 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition flex items-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    אשר לביצוע
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
