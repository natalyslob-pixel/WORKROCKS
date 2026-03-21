import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  TrendingUp, 
  Users, 
  FileText, 
  ShieldCheck,
  Zap,
  Star,
  Palette
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getAIStats } from '../../utils/db';
import { useLanguage } from '../../context/LanguageContext';

export default function AgentDashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const data = await getAIStats();
      setStats(data);
      setLoading(false);
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const statCards = [
    { label: t.ai?.activeAgents || 'סוכנים פעילים', value: stats.activeAgents, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: t.ai?.pendingTasks || 'משימות פתוחות', value: stats.pendingTasks, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: t.ai?.completedToday || 'בוצעו היום', value: stats.completedToday, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: t.ai?.avgScore || 'ציון מערכת ממוצע', value: stats.avgScore, icon: Star, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4"
          >
            <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500">{stat.label}</p>
              <p className="text-2xl font-black text-slate-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Status Chart Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 min-h-[400px]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-black text-slate-900">ביצועי מערכת בזמן אמת</h3>
                <p className="text-slate-500 font-medium">מעקב אחר פעילות סוכני ה-AI</p>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-sm font-bold hover:bg-slate-200 transition">יום</button>
                <button className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-bold shadow-lg shadow-blue-200 transition">שבוע</button>
              </div>
            </div>
            
            {/* Placeholder for Chart */}
            <div className="h-64 flex items-end gap-4 px-4">
              {[65, 45, 75, 55, 85, 95, 70].map((height, i) => (
                <div key={i} className="flex-grow group relative">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    className="bg-blue-500 rounded-t-lg group-hover:bg-blue-400 transition-colors"
                  ></motion.div>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-xs py-1 px-2 rounded font-bold">
                    {height}%
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-3 gap-4">
            <button className="bg-blue-600 text-white p-6 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition flex flex-col items-center gap-3">
              <Zap className="w-6 h-6" />
              <span className="font-bold text-sm">ניתוח דוח מהיר</span>
            </button>
            <button className="bg-white text-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-500 transition flex flex-col items-center gap-3">
              <Palette className="w-6 h-6 text-blue-600" />
              <span className="font-bold text-sm">יצירת פוסט</span>
            </button>
            <button className="bg-white text-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-500 transition flex flex-col items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-emerald-600" />
              <span className="font-bold text-sm">אישור משימות</span>
            </button>
          </div>
        </div>

        {/* Sidebar Status Area */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-black text-slate-900 mb-6">פעילות אחרונה</h3>
            <div className="space-y-6">
              {stats.recentActivities.map((activity: any) => (
                <div key={activity.id} className="flex gap-4">
                  <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                    activity.status === 'success' ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}></div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{activity.action}</p>
                    <p className="text-xs font-medium text-slate-500">{activity.agent} • {activity.time}</p>
                  </div>
                </div>
              ))}
              {stats.recentActivities.length === 0 && (
                <p className="text-center text-slate-400 font-bold py-4">אין פעילות אחרונה</p>
              )}
            </div>
            <button className="w-full mt-8 py-3 text-sm font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition">
              צפה בכל הפעילות
            </button>
          </div>

          <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold">סטטוס סוכן HR</h3>
              <Activity className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-sm text-slate-400 mb-6">הסוכן המבקר סרק 12 משימות ב-24 השעות האחרונות. הכל תקין.</p>
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                <span>יעילות מערכת</span>
                <span>98%</span>
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '98%' }}
                  className="h-full bg-emerald-400"
                ></motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
