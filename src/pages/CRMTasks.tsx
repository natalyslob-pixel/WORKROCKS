import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, AlertCircle, Plus } from 'lucide-react';

export default function CRMTasks() {
  const [filter, setFilter] = useState<'today' | 'tomorrow' | 'week' | 'month'>('today');

  const tasks = [
    { id: 1, title: 'שיחת פולואפ - יוסי כהן', time: '10:00', priority: 'high', status: 'pending' },
    { id: 2, title: 'שליחת חוזה - מגדלי העיר', time: '12:30', priority: 'medium', status: 'completed' },
    { id: 3, title: 'פגישת צוות שבועית', time: '15:00', priority: 'low', status: 'pending' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-slate-100">
          {[
            { id: 'today', label: 'היום' },
            { id: 'tomorrow', label: 'מחר' },
            { id: 'week', label: 'השבוע' },
            { id: 'month', label: 'החודש' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as any)}
              className={`px-6 py-2 rounded-xl font-bold transition-all ${
                filter === f.id ? 'bg-blue-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button className="bg-blue-900 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-blue-800 transition shadow-lg">
          <Plus className="w-5 h-5" />
          <span>משימה חדשה</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {tasks.map((task) => (
            <div key={task.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between group hover:border-blue-200 transition-all">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  task.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                }`}>
                  {task.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                </div>
                <div>
                  <h4 className={`font-black ${task.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                    {task.title}
                  </h4>
                  <p className="text-xs font-bold text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {task.time}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                  task.priority === 'high' ? 'bg-red-100 text-red-600' :
                  task.priority === 'medium' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'
                }`}>
                  {task.priority}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-blue-900 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-2xl font-black mb-4">סיכום משימות</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-4xl font-black">12</p>
                  <p className="text-blue-300 font-bold">משימות פתוחות</p>
                </div>
                <TrendingUpIcon className="w-12 h-12 text-blue-700 opacity-50" />
              </div>
              <div className="h-2 bg-blue-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 w-2/3"></div>
              </div>
              <p className="text-xs text-blue-300 font-bold">66% מהמשימות הושלמו השבוע</p>
            </div>
          </div>
          <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-blue-800 rounded-full blur-3xl opacity-50"></div>
        </div>
      </div>
    </div>
  );
}

function TrendingUpIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}
