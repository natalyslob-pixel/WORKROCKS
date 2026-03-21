import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Palette, 
  ShieldCheck, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  Clock,
  ArrowRight,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Activity,
  Star,
  MessageSquare,
  Home
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../firebase';
import { collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';

// Sub-components
import AgentDashboard from '../components/ai/AgentDashboard';
import AgentList from '../components/ai/AgentList';
import ReportCenter from '../components/ai/ReportCenter';
import MarketingStudio from '../components/ai/MarketingStudio';
import HRControl from '../components/ai/HRControl';
import ApprovalsList from '../components/ai/ApprovalsList';
import SocialAgent from './SocialAgent';

type Tab = 'dashboard' | 'agents' | 'reports' | 'marketing' | 'hr' | 'approvals' | 'social';

export default function AIAgents() {
  const { t, language, dir } = useLanguage();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const tabs = [
    { id: 'dashboard', label: t.ai?.dashboard || 'דאשבורד', icon: LayoutDashboard },
    { id: 'agents', label: t.ai?.agents || 'סוכנים', icon: Users },
    { id: 'reports', label: t.ai?.reports || 'דוחות וניתוח', icon: FileText },
    { id: 'marketing', label: t.ai?.marketing || 'סטודיו שיווק', icon: Palette },
    { id: 'social', label: 'סוכן Social & SEO', icon: TrendingUp },
    { id: 'approvals', label: t.ai?.approvals || 'אישורים', icon: ShieldCheck },
    { id: 'hr', label: t.ai?.hr || 'בקרת כ"א', icon: Activity },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <AgentDashboard />;
      case 'agents': return <AgentList />;
      case 'reports': return <ReportCenter />;
      case 'marketing': return <MarketingStudio />;
      case 'social': return <SocialAgent />;
      case 'hr': return <HRControl />;
      case 'approvals': return <ApprovalsList />;
      default: return <AgentDashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-slate-900 text-white flex flex-col shadow-2xl relative z-20"
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-black text-xl tracking-tighter"
            >
              AI ORCHESTRATOR
            </motion.span>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-800 rounded-lg transition"
          >
            <ArrowRight className={`w-5 h-5 transition-transform ${isSidebarOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <nav className="flex-grow px-3 space-y-2 mt-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all group ${
                activeTab === tab.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <tab.icon className={`w-6 h-6 shrink-0 ${activeTab === tab.id ? 'text-white' : 'group-hover:text-amber-400'}`} />
              {isSidebarOpen && (
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="font-bold whitespace-nowrap"
                >
                  {tab.label}
                </motion.span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-4">
          <Link 
            to="/" 
            className={`flex items-center gap-4 p-3 rounded-xl transition-all text-slate-400 hover:bg-slate-800 hover:text-white ${!isSidebarOpen && 'justify-center'}`}
          >
            <Home className="w-6 h-6 shrink-0" />
            {isSidebarOpen && (
              <span className="font-bold whitespace-nowrap">{t.nav.home}</span>
            )}
          </Link>

          <div className={`flex items-center gap-3 ${!isSidebarOpen && 'justify-center'}`}>
            <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center font-black text-slate-900 shrink-0">
              {user?.name?.[0] || 'A'}
            </div>
            {isSidebarOpen && (
              <div className="overflow-hidden">
                <p className="font-bold truncate">{user?.name || 'Admin'}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-grow flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">
              {tabs.find(t => t.id === activeTab)?.label}
            </h1>
            <div className="h-6 w-px bg-slate-200"></div>
            <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
              <Clock className="w-4 h-4" />
              <span>{new Date().toLocaleDateString(language === 'he' ? 'he-IL' : 'en-US')}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="חיפוש..."
                className="pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white focus:border-blue-500 rounded-lg text-sm font-medium w-64 transition-all outline-none"
              />
            </div>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition relative">
              <AlertCircle className="w-5 h-5 text-slate-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-grow overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
