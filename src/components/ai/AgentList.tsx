import React, { useState, useEffect } from 'react';
import { 
  Users, 
  MoreVertical, 
  Activity, 
  Star, 
  MessageSquare,
  Zap,
  ShieldCheck,
  TrendingUp,
  Settings,
  Pause,
  Play,
  Download,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAIAgents, addAIAgent, runManualBackup, runSiteUpgrade } from '../../utils/db';

export default function AgentList() {
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeStep, setUpgradeStep] = useState<'input' | 'thinking' | 'result'>('input');
  const [upgradeRequest, setUpgradeRequest] = useState('');
  const [upgradeResult, setUpgradeResult] = useState('');
  const [backupStatus, setBackupStatus] = useState<{ loading: boolean; message: string | null; type: 'success' | 'error' | null }>({
    loading: false,
    message: null,
    type: null
  });
  const [newAgent, setNewAgent] = useState({
    name: '',
    type: 'Deployment',
    description: '',
    status: 'active',
    score: 9.0,
    tasks: 0
  });

  const fetchAgents = async () => {
    setLoading(true);
    const data = await getAIAgents();
    setAgents(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleRunBackup = async () => {
    setBackupStatus({ loading: true, message: 'מבצע בדיקות אתר וגיבוי...', type: null });
    const result = await runManualBackup();
    setBackupStatus({ 
      loading: false, 
      message: result.message, 
      type: result.success ? 'success' : 'error' 
    });
    
    // Clear message after 5 seconds
    setTimeout(() => {
      setBackupStatus(prev => ({ ...prev, message: null }));
    }, 5000);
    
    fetchAgents();
  };

  const handleUpgradeRequest = () => {
    if (!upgradeRequest.trim()) return;
    setUpgradeStep('thinking');
    // Simulate thinking
    setTimeout(() => {
      setUpgradeStep('result');
    }, 2000);
  };

  const handleExecuteUpgrade = async () => {
    setUpgradeStep('thinking');
    const result = await runSiteUpgrade(upgradeRequest);
    if (result.success) {
      setUpgradeResult(result.summary || '');
      setUpgradeStep('result');
      fetchAgents();
    } else {
      alert(result.message);
      setShowUpgradeModal(false);
    }
  };

  const handleAddAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    await addAIAgent(newAgent);
    setShowAddModal(false);
    setNewAgent({
      name: '',
      type: 'Deployment',
      description: '',
      status: 'active',
      score: 9.0,
      tasks: 0
    });
    fetchAgents();
  };

  const filteredAgents = filter === 'all' 
    ? agents 
    : agents.filter(a => a.status === filter || a.type === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {backupStatus.message && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`p-4 rounded-2xl flex items-center gap-3 shadow-lg ${
              backupStatus.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 
              backupStatus.type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 
              'bg-blue-50 text-blue-700 border border-blue-100'
            }`}
          >
            {backupStatus.loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
            ) : backupStatus.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span className="font-bold">{backupStatus.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
          {['all', 'active', 'Maintenance', 'Deployment', 'Marketing', 'Sales'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-bold capitalize whitespace-nowrap transition ${
                filter === f ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'
              }`}
            >
              {f === 'all' ? 'הכל' : f}
            </button>
          ))}
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={() => {
              setUpgradeStep('input');
              setUpgradeRequest('');
              setUpgradeResult('');
              setShowUpgradeModal(true);
            }}
            className="flex-grow md:flex-none bg-blue-900 text-white px-6 py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition shadow-lg shadow-blue-200"
          >
            <TrendingUp className="w-4 h-4" />
            שדרג אתר
          </button>
          <button 
            onClick={handleRunBackup}
            disabled={backupStatus.loading}
            className="flex-grow md:flex-none bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            הפעל גיבוי ידני
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex-grow md:flex-none bg-blue-600 text-white px-6 py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition shadow-lg shadow-blue-200"
          >
            <Zap className="w-4 h-4" />
            הוסף סוכן חדש
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredAgents.map((agent, index) => (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:border-blue-100 transition-all group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                agent.status === 'active' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'
              }`}>
                <Activity className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-1 rounded-lg text-xs font-black">
                  <Star className="w-3 h-3 fill-current" />
                  {agent.score}
                </div>
                <button className="p-2 hover:bg-slate-50 rounded-lg transition">
                  <MoreVertical className="w-5 h-5 text-slate-400" />
                </button>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors">{agent.name}</h4>
              <p className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-2">{agent.type}</p>
              <p className="text-sm text-slate-500 font-medium line-clamp-2">{agent.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-slate-50 p-3 rounded-2xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">משימות</p>
                <p className="text-lg font-black text-slate-900">{agent.tasks}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">סטטוס</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className={`w-2 h-2 rounded-full ${agent.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></div>
                  <span className="text-sm font-bold text-slate-700 capitalize">{agent.status}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-grow bg-slate-900 text-white py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition">
                ניהול סוכן
              </button>
              <button className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition">
                {agent.status === 'active' ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              <button className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Upgrade Site Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-2xl font-black text-blue-900">שדרג אתר</h3>
              <button onClick={() => setShowUpgradeModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition">
                <MoreVertical className="w-6 h-6 rotate-45" />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              {upgradeStep === 'input' && (
                <div className="space-y-4">
                  <p className="font-bold text-slate-700">תרשום מה ברצונך להוסיף לאתר:</p>
                  <textarea 
                    value={upgradeRequest}
                    onChange={(e) => setUpgradeRequest(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-600 outline-none h-32"
                    placeholder="לדוגמה: הוסף מערכת צ'אט חי, הוסף עמוד גלריה חדש..."
                  />
                  <button 
                    onClick={handleUpgradeRequest}
                    className="w-full bg-blue-600 text-white py-4 rounded-xl font-black hover:bg-blue-700 transition shadow-lg"
                  >
                    שלח לבדיקת סוכן AI
                  </button>
                </div>
              )}

              {upgradeStep === 'thinking' && (
                <div className="py-12 flex flex-col items-center gap-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  <p className="font-black text-blue-900 animate-pulse">סוכן AI מבצע חשיבה ותכנון...</p>
                </div>
              )}

              {upgradeStep === 'result' && !upgradeResult && (
                <div className="space-y-4">
                  <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                    <p className="font-bold text-blue-900 mb-2">הצעה לשדרוג:</p>
                    <p className="text-slate-700">הסוכן מוכן להטמיע את השינויים שביקשת. התהליך יכלול כתיבת קוד, בדיקות תקינות וגיבוי מלא.</p>
                  </div>
                  <button 
                    onClick={handleExecuteUpgrade}
                    className="w-full bg-emerald-600 text-white py-4 rounded-xl font-black hover:bg-emerald-700 transition shadow-lg"
                  >
                    בצע שינויים
                  </button>
                </div>
              )}

              {upgradeStep === 'result' && upgradeResult && (
                <div className="space-y-4">
                  <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                    <div className="flex items-center gap-2 text-emerald-700 mb-4">
                      <CheckCircle2 className="w-6 h-6" />
                      <p className="font-black text-lg">השדרוג הושלם בהצלחה!</p>
                    </div>
                    <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                      {upgradeResult}
                    </pre>
                  </div>
                  <button 
                    onClick={() => setShowUpgradeModal(false)}
                    className="w-full bg-slate-900 text-white py-4 rounded-xl font-black hover:bg-slate-800 transition shadow-lg"
                  >
                    סגור
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* Add Agent Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-2xl font-black text-blue-900">הוסף סוכן AI חדש</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition">
                <MoreVertical className="w-6 h-6 rotate-45" />
              </button>
            </div>
            
            <form onSubmit={handleAddAgent} className="p-8 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">שם הסוכן</label>
                <input 
                  type="text" 
                  required
                  value={newAgent.name}
                  onChange={(e) => setNewAgent({...newAgent, name: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-600 outline-none"
                  placeholder="לדוגמה: GitHub Deployer"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">סוג</label>
                <select 
                  value={newAgent.type}
                  onChange={(e) => setNewAgent({...newAgent, type: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-600 outline-none"
                >
                  <option value="Deployment">Deployment</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales">Sales</option>
                  <option value="Support">Support</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">תיאור התפקיד</label>
                <textarea 
                  required
                  value={newAgent.description}
                  onChange={(e) => setNewAgent({...newAgent, description: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-600 outline-none h-32"
                  placeholder="תאר מה הסוכן אמור לעשות..."
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-blue-600 text-white py-4 rounded-xl font-black hover:bg-blue-700 transition shadow-lg shadow-blue-200"
              >
                צור סוכן
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
