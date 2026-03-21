import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, Building2, FileText, CreditCard, PieChart, Settings, Clock, LogOut, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function CRMLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'לוח מחוונים', path: '/crm' },
    { icon: Users, label: 'לידים', path: '/crm/leads' },
    { icon: Building2, label: 'פרויקטים', path: '/crm/projects' },
    { icon: FileText, label: 'מסמכים', path: '/crm/documents' },
    { icon: CreditCard, label: 'כספים', path: '/crm/finance' },
    { icon: PieChart, label: 'דוחות BI', path: '/crm/reports' },
    { icon: Clock, label: 'משימות', path: '/crm/tasks' },
  ];

  if (user?.role === 'admin') {
    menuItems.push({ icon: Users, label: t.nav.users, path: '/crm/users' });
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-900 text-white flex flex-col shadow-2xl z-50">
        <div className="p-8">
          <h1 className="text-2xl font-black tracking-tighter">WORKROCKS <span className="text-amber-400">CRM</span></h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={`${item.path}-${index}`}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive ? 'bg-amber-500 text-blue-900 font-bold shadow-lg' : 'hover:bg-blue-800 text-blue-100'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-blue-900' : 'text-blue-300 group-hover:text-white'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-blue-800 space-y-4">
          <Link
            to="/"
            className="w-full flex items-center gap-3 px-4 py-2 text-blue-300 hover:text-white hover:bg-blue-800 rounded-lg transition"
          >
            <Home className="w-4 h-4" />
            <span>{t.nav.home}</span>
          </Link>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-blue-900 font-black">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="font-bold truncate">{user?.name}</p>
              <p className="text-xs text-blue-300 capitalize">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-4 py-2 text-blue-300 hover:text-white hover:bg-red-500/20 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            <span>התנתק</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-black text-slate-800">
              {menuItems.find(i => i.path === location.pathname)?.label || 'מערכת ניהול'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-blue-600 transition relative">
              <Clock className="w-6 h-6" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="h-8 w-px bg-slate-200 mx-2"></div>
            <div className="text-left">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tenant ID</p>
              <p className="text-sm font-black text-blue-900">{user?.tenantId}</p>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
