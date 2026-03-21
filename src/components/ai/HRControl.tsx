import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Star, 
  ShieldCheck, 
  AlertCircle, 
  TrendingUp, 
  CheckCircle, 
  MessageSquare,
  Zap,
  MoreVertical,
  Clock,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getAIHRAudits, runAIHRAudit } from '../../utils/db';

export default function HRControl() {
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAudits();
  }, []);

  const fetchAudits = async () => {
    const data = await getAIHRAudits();
    setAgents(data);
    setLoading(false);
  };

  const handleRunAudit = async () => {
    setLoading(true);
    await runAIHRAudit();
    await fetchAudits();
  };

  return (
    <div className="space-y-8">
      {/* Audit Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-black text-slate-900">דוח בקרת איכות סוכנים</h3>
              <p className="text-slate-500 font-medium">ניתוח ביצועים ודירוג ע"י סוכן HR</p>
            </div>
            <button 
              onClick={handleRunAudit}
              className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition shadow-lg shadow-blue-200"
            >
              <Zap className="w-4 h-4" />
              הרץ ביקורת פתע
            </button>
          </div>

          <div className="space-y-6">
            {loading ? (
              <div className="py-12 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              </div>
            ) : agents.map((agent) => (
              <div key={agent.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group hover:border-blue-200 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm">
                    <Activity className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900">{agent.name}</h4>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">ביקורת אחרונה: {agent.lastAudit}</p>
                  </div>
                </div>

                <div className="flex items-center gap-12">
                  <div className="text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">ציון</p>
                    <div className="flex items-center gap-1 font-black text-lg">
                      <Star className="w-4 h-4 text-amber-500 fill-current" />
                      {agent.score}
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">מגמה</p>
                    {agent.trend === 'up' ? (
                      <ArrowUpRight className="w-6 h-6 text-emerald-500 mx-auto" />
                    ) : agent.trend === 'down' ? (
                      <ArrowDownRight className="w-6 h-6 text-red-500 mx-auto" />
                    ) : (
                      <TrendingUp className="w-6 h-6 text-slate-400 mx-auto" />
                    )}
                  </div>

                  <div className="text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">סטטוס</p>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                      agent.status === 'excellent' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {agent.status}
                    </span>
                  </div>

                  <button className="p-2 hover:bg-white rounded-lg transition text-slate-400 group-hover:text-blue-600">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* HR Insights Sidebar */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              תובנות HR
            </h3>
            <div className="space-y-6">
              <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-sm font-bold text-emerald-400 mb-2">שיפור משמעותי</p>
                <p className="text-xs text-slate-400 leading-relaxed">סוכן השיווק שיפר את דיוק התוכן ב-12% לאחר עדכון הנחיות המותג.</p>
              </div>
              <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-sm font-bold text-amber-400 mb-2">דרושה תשומת לב</p>
                <p className="text-xs text-slate-400 leading-relaxed">סוכן המכירות מציג ירידה קלה במהירות התגובה ללידים חמים.</p>
              </div>
            </div>
            <button className="w-full mt-8 py-3 bg-white text-slate-900 rounded-xl font-black text-sm hover:bg-slate-100 transition">
              הפק דוח בקרת איכות
            </button>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-black text-slate-900 mb-6">משימות בקרה</h3>
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">אימות נתוני דוח כספי Q1</p>
                    <p className="text-[10px] text-slate-400 font-bold">ממתין לאישור אנושי</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
