import React, { useState, useEffect } from 'react';
import { Search, Filter, Plus, MoreVertical, Phone, Mail, User, Trash2, CheckCircle, Download, FileText, ChevronDown, FileArchive } from 'lucide-react';
import { Lead, getLeads, updateLeadStatus, exportLeadsToExcel, exportAllDataToExcel, getProjects } from '../utils/crmData';
import { getLeadsFromFirestore } from '../utils/db';
import { motion, AnimatePresence } from 'motion/react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

const statusColors = {
  new: 'bg-blue-100 text-blue-700',
  initial_material: 'bg-indigo-100 text-indigo-700',
  meeting_pending: 'bg-amber-100 text-amber-700',
  meeting_held: 'bg-emerald-100 text-emerald-700',
  quote_sent: 'bg-purple-100 text-purple-700',
  hot: 'bg-red-100 text-red-700',
  follow_up: 'bg-slate-100 text-slate-700',
  not_relevant: 'bg-gray-100 text-gray-500',
  relevant: 'bg-green-100 text-green-700',
};

const statusLabels = {
  new: 'ליד חדש',
  initial_material: 'נשלח חומר',
  meeting_pending: 'לקראת פגישה',
  meeting_held: 'התקיימה פגישה',
  quote_sent: 'הצעת מחיר',
  hot: 'חם לסגירה',
  follow_up: 'במעקב',
  not_relevant: 'לא רלוונטי',
  relevant: 'רלוונטי',
};

const notRelevantReasons = [
  'תקציב נמוך', 'אזור לא מתאים', 'לא בשל לעסקה', 'לא רציני', 'מרגל / מתחרה',
  'סגר עם מתחרה', 'בעיה במזומנים', 'פולואפ מתמשך', 'איכות נמוכה', 'אין מוצר מתאים',
  'סיבה פתוחה'
];

export default function CRMLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [showReportsModal, setShowReportsModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const fetchLeads = async () => {
    setLoading(true);
    const fsLeads = await getLeadsFromFirestore();
    const localLeads = getLeads();
    
    // Combine and remove duplicates by ID
    const combined = [...fsLeads, ...localLeads];
    const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
    
    setLeads(unique as Lead[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleStatusChange = async (leadId: string, status: Lead['status'], reason?: string) => {
    if (status === 'not_relevant' && !reason) {
      const lead = leads.find(l => l.id === leadId);
      if (lead) {
        setSelectedLead(lead);
        setShowReasonModal(true);
      }
      return;
    }
    await updateLeadStatus(leadId, status, reason);
    fetchLeads();
  };

  const handleExportCurrent = () => {
    exportLeadsToExcel(filteredLeads, `leads_filtered_${new Date().toLocaleDateString()}.xlsx`);
  };

  const handleExportAll = () => {
    exportLeadsToExcel(leads, `all_leads_${new Date().toLocaleDateString()}.xlsx`);
  };

  const handleExportCustomers = () => {
    const customers = leads.filter(l => l.status === 'relevant' || l.status === 'hot');
    exportLeadsToExcel(customers, `customer_list_${new Date().toLocaleDateString()}.xlsx`);
  };

  const handleExportFullSystem = async () => {
    const projects = getProjects();
    await exportAllDataToExcel(leads, projects, `workrocks_full_system_data_${new Date().toLocaleDateString()}.xlsx`);
  };

  const handleExportZip = async () => {
    const zip = new JSZip();
    const folder = zip.folder("crm_export");
    
    // Create a text file with leads data
    const leadsContent = leads.map(l => 
      `Name: ${l.name}, Email: ${l.email}, Phone: ${l.phone}, Topic: ${l.topic}, Status: ${statusLabels[l.status as keyof typeof statusLabels]}`
    ).join('\n');
    
    folder?.file("leads_summary.txt", leadsContent);
    
    // Also include a CSV version
    const csvHeader = "Name,Email,Phone,Topic,Status,Source,AssignedTo\n";
    const csvRows = leads.map(l => 
      `"${l.name}","${l.email}","${l.phone}","${l.topic}","${statusLabels[l.status as keyof typeof statusLabels]}","${l.source}","${l.assignedTo}"`
    ).join('\n');
    
    folder?.file("leads.csv", csvHeader + csvRows);

    const blob = await zip.generateAsync({ type: "blob" });
    saveAs(blob, `crm_leads_export_${new Date().toLocaleDateString()}.zip`);
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.topic.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex gap-4 flex-1 max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="חיפוש לידים (שם, מייל, נושא)..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-12 pl-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 transition-all shadow-sm font-medium"
            />
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              className={`flex items-center gap-2 px-4 py-3 border rounded-2xl transition shadow-sm font-bold ${
                statusFilter !== 'all' ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Filter className="w-5 h-5" />
              <span>{statusFilter === 'all' ? 'סינון' : statusLabels[statusFilter as keyof typeof statusLabels]}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilterMenu ? 'rotate-180' : ''}`} />
            </button>
            
            <AnimatePresence>
              {showFilterMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute left-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden"
                >
                  <button 
                    onClick={() => { setStatusFilter('all'); setShowFilterMenu(false); }}
                    className="w-full text-right px-4 py-3 hover:bg-slate-50 font-bold text-slate-700 border-b border-slate-50"
                  >
                    הכל
                  </button>
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <button 
                      key={value}
                      onClick={() => { setStatusFilter(value); setShowFilterMenu(false); }}
                      className="w-full text-right px-4 py-3 hover:bg-slate-50 font-bold text-slate-700 border-b border-slate-50 last:border-0"
                    >
                      {label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button 
            onClick={() => setShowReportsModal(true)}
            className="bg-white px-4 py-3 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition shadow-sm flex items-center gap-2 font-bold"
          >
            <FileText className="w-5 h-5" />
            <span className="hidden sm:inline">דוחות וייצוא</span>
          </button>
        </div>
        
        <button className="bg-blue-900 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-blue-800 transition shadow-lg">
          <Plus className="w-5 h-5" />
          <span>יצירת ליד</span>
        </button>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center text-slate-400 font-bold">טוען לידים...</div>
        ) : (
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-sm font-black text-slate-500 uppercase tracking-wider">שם הלקוח</th>
                <th className="px-6 py-4 text-sm font-black text-slate-500 uppercase tracking-wider">טלפון</th>
                <th className="px-6 py-4 text-sm font-black text-slate-500 uppercase tracking-wider">נושא הפניה</th>
                <th className="px-6 py-4 text-sm font-black text-slate-500 uppercase tracking-wider">מקור</th>
                <th className="px-6 py-4 text-sm font-black text-slate-500 uppercase tracking-wider">סטטוס</th>
                <th className="px-6 py-4 text-sm font-black text-slate-500 uppercase tracking-wider">אחראי</th>
                <th className="px-6 py-4 text-sm font-black text-slate-500 uppercase tracking-wider text-left">פעולות</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center text-slate-400 font-bold">לא נמצאו לידים התואמים את החיפוש</td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold">
                          {lead.name[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{lead.name}</p>
                          <p className="text-xs text-slate-400">{lead.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-600">{lead.phone}</td>
                    <td className="px-6 py-4 text-sm font-bold text-blue-900">{lead.topic}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{lead.source}</td>
                    <td className="px-6 py-4">
                      <select 
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value as Lead['status'])}
                        className={`px-3 py-1 rounded-full text-xs font-bold outline-none border-none cursor-pointer ${statusColors[lead.status]}`}
                      >
                        {Object.entries(statusLabels).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-700">{lead.assignedTo}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 hover:bg-blue-100 text-blue-600 rounded-lg transition"><Phone className="w-4 h-4" /></button>
                        <button className="p-2 hover:bg-emerald-100 text-emerald-600 rounded-lg transition"><CheckCircle className="w-4 h-4" /></button>
                        <button className="p-2 hover:bg-slate-200 text-slate-600 rounded-lg transition"><MoreVertical className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Reports Modal */}
      <AnimatePresence>
        {showReportsModal && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="text-2xl font-black text-blue-900">מרכז דוחות וייצוא</h3>
                <button onClick={() => setShowReportsModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition">
                  <MoreVertical className="w-6 h-6 rotate-45" />
                </button>
              </div>
              
              <div className="p-8 space-y-4">
                <p className="text-slate-500 font-bold mb-4">בחר את סוג הדוח לייצוא לקובץ Excel:</p>
                
                <button 
                  onClick={() => { handleExportCurrent(); setShowReportsModal(false); }}
                  className="w-full flex items-center justify-between p-5 rounded-2xl border border-slate-200 hover:border-blue-600 hover:bg-blue-50 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Filter className="w-6 h-6" />
                    </div>
                    <div className="text-right">
                      <p className="font-black text-slate-800">ייצוא התצוגה הנוכחית</p>
                      <p className="text-sm text-slate-400 font-bold">ייצוא הלידים המסוננים כרגע בטבלה</p>
                    </div>
                  </div>
                  <Download className="w-5 h-5 text-slate-300 group-hover:text-blue-600" />
                </button>

                <button 
                  onClick={() => { handleExportAll(); setShowReportsModal(false); }}
                  className="w-full flex items-center justify-between p-5 rounded-2xl border border-slate-200 hover:border-indigo-600 hover:bg-indigo-50 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      <User className="w-6 h-6" />
                    </div>
                    <div className="text-right">
                      <p className="font-black text-slate-800">ייצוא כל הלידים</p>
                      <p className="text-sm text-slate-400 font-bold">ייצוא מלא של כל הלידים במערכת</p>
                    </div>
                  </div>
                  <Download className="w-5 h-5 text-slate-300 group-hover:text-indigo-600" />
                </button>

                <button 
                  onClick={() => { handleExportCustomers(); setShowReportsModal(false); }}
                  className="w-full flex items-center justify-between p-5 rounded-2xl border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <div className="text-right">
                      <p className="font-black text-slate-800">רשימת לקוחות</p>
                      <p className="text-sm text-slate-400 font-bold">לידים בסטטוס 'רלוונטי' או 'חם'</p>
                    </div>
                  </div>
                  <Download className="w-5 h-5 text-slate-300 group-hover:text-emerald-600" />
                </button>

                <button 
                  onClick={() => { handleExportFullSystem(); setShowReportsModal(false); }}
                  className="w-full flex items-center justify-between p-5 rounded-2xl border border-slate-200 hover:border-amber-600 hover:bg-amber-50 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
                      <Plus className="w-6 h-6 rotate-45" />
                    </div>
                    <div className="text-right">
                      <p className="font-black text-slate-800">ייצוא נתוני מערכת מלאים</p>
                      <p className="text-sm text-slate-400 font-bold">לידים + פרויקטים + יחידות דיור</p>
                    </div>
                  </div>
                  <Download className="w-5 h-5 text-slate-300 group-hover:text-amber-600" />
                </button>

                <button 
                  onClick={() => { handleExportZip(); setShowReportsModal(false); }}
                  className="w-full flex items-center justify-between p-5 rounded-2xl border border-slate-200 hover:border-orange-600 hover:bg-orange-50 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-colors">
                      <FileArchive className="w-6 h-6" />
                    </div>
                    <div className="text-right">
                      <p className="font-black text-slate-800">ייצוא כקובץ ZIP</p>
                      <p className="text-sm text-slate-400 font-bold">ייצוא כל הלידים בפורמט ZIP (CSV + TXT)</p>
                    </div>
                  </div>
                  <Download className="w-5 h-5 text-slate-300 group-hover:text-orange-600" />
                </button>
              </div>
              
              <div className="p-8 bg-slate-50 text-center">
                <button 
                  onClick={() => setShowReportsModal(false)}
                  className="text-slate-400 font-bold hover:text-slate-600 transition"
                >
                  סגור
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reason Modal */}
      {showReasonModal && selectedLead && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
            <h3 className="text-2xl font-black text-blue-900 mb-6">סיבת פסילת ליד</h3>
            <div className="grid grid-cols-1 gap-3">
              {notRelevantReasons.map((reason) => (
                <button
                  key={reason}
                  onClick={() => {
                    handleStatusChange(selectedLead.id, 'not_relevant', reason);
                    setShowReasonModal(false);
                    setSelectedLead(null);
                  }}
                  className="w-full text-right p-4 rounded-xl border border-slate-200 hover:border-blue-600 hover:bg-blue-50 transition-all font-bold text-slate-700"
                >
                  {reason}
                </button>
              ))}
            </div>
            <button 
              onClick={() => {
                setShowReasonModal(false);
                setSelectedLead(null);
              }}
              className="w-full mt-6 py-4 text-slate-400 font-bold hover:text-slate-600 transition"
            >
              ביטול
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
