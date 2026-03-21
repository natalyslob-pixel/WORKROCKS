import React, { useEffect, useState } from 'react';
import { getCRMStats } from '../utils/db';
import { Users, Globe, MessageSquare, TrendingUp, Clock, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { motion } from 'motion/react';

export default function CRM() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const data = await getCRMStats();
      setStats(data);
      setLoading(false);
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  const COLORS = ['#1e3a8a', '#2563eb', '#60a5fa', '#93c5fd', '#dbeafe'];

  return (
    <div className="p-4 md:p-8 space-y-8" dir="rtl">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-black text-blue-900">לוח בקרה CRM</h1>
        <div className="flex items-center gap-2 text-slate-500 font-bold bg-white px-4 py-2 rounded-xl border border-slate-100">
          <Clock className="w-4 h-4" />
          <span>עודכן לאחרונה: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white p-6 rounded-[2rem] shadow-xl border border-slate-100 flex items-center gap-6"
        >
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
            <MessageSquare className="w-8 h-8 text-blue-900" />
          </div>
          <div>
            <p className="text-slate-500 font-bold">סה"כ לידים</p>
            <h3 className="text-3xl font-black text-blue-900">{stats.totalLeads}</h3>
          </div>
        </motion.div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-[2rem] shadow-xl border border-slate-100 flex items-center gap-6"
        >
          <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center">
            <Globe className="w-8 h-8 text-amber-600" />
          </div>
          <div>
            <p className="text-slate-500 font-bold">אתרים באוויר</p>
            <h3 className="text-3xl font-black text-blue-900">{stats.totalWebsites}</h3>
          </div>
        </motion.div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-[2rem] shadow-xl border border-slate-100 flex items-center gap-6"
        >
          <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center">
            <Users className="w-8 h-8 text-emerald-600" />
          </div>
          <div>
            <p className="text-slate-500 font-bold">משתמשים רשומים</p>
            <h3 className="text-3xl font-black text-blue-900">{stats.totalUsers}</h3>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Leads by Status Chart */}
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100"
        >
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black text-blue-900">פילוח לידים לפי סטטוס</h3>
            <TrendingUp className="w-6 h-6 text-blue-600" />
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.leadsByStatus}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontWeight: 'bold' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontWeight: 'bold' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                  {stats.leadsByStatus.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100"
        >
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black text-blue-900">לידים אחרונים</h3>
            <button className="text-blue-600 font-bold flex items-center gap-1 hover:underline">
              צפה בהכל <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-4">
            {stats.recentLeads.map((lead: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center font-black text-blue-900 border border-slate-200">
                    {lead.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-black text-blue-900">{lead.name}</p>
                    <p className="text-xs text-slate-500 font-bold">{lead.topic}</p>
                  </div>
                </div>
                <div className="text-left">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-black">
                    {lead.status}
                  </span>
                </div>
              </div>
            ))}
            {stats.recentLeads.length === 0 && (
              <div className="text-center py-12 text-slate-400 font-bold">אין לידים להצגה</div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
