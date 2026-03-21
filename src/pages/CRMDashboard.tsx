import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Users, Building2, TrendingUp, AlertCircle, Globe, Plus } from 'lucide-react';
import WebsiteBuilder from '../components/WebsiteBuilder';

const data = [
  { name: 'לידים חדשים', value: 400 },
  { name: 'בטיפול', value: 300 },
  { name: 'פגישה', value: 200 },
  { name: 'סגירה', value: 100 },
];

const COLORS = ['#1e3a8a', '#3b82f6', '#f59e0b', '#10b981'];

export default function CRMDashboard() {
  const [isWebsiteBuilderOpen, setIsWebsiteBuilderOpen] = React.useState(false);

  return (
    <div className="space-y-8">
      {/* Header Actions */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-black text-slate-800">לוח מחוונים</h2>
        <button 
          onClick={() => setIsWebsiteBuilderOpen(true)}
          className="bg-amber-500 text-blue-900 px-8 py-4 rounded-2xl font-black text-lg hover:bg-amber-600 transition shadow-lg flex items-center gap-3"
        >
          <Globe className="w-6 h-6" />
          <span>בנה אתר</span>
        </button>
      </div>

      <WebsiteBuilder isOpen={isWebsiteBuilderOpen} onClose={() => setIsWebsiteBuilderOpen(false)} />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'לידים חדשים היום', value: '24', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'עסקאות פתוחות', value: '13', icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'משימות להיום', value: '7', icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'פרויקטים פעילים', value: '4', icon: Building2, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-400">{stat.label}</p>
              <p className="text-2xl font-black text-slate-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales Chart */}
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
          <h3 className="text-lg font-black text-slate-800 mb-6">ביצועי מכירות חודשיים</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" fill="#1e3a8a" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Distribution */}
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
          <h3 className="text-lg font-black text-slate-800 mb-6">פילוח לידים לפי סטטוס</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
