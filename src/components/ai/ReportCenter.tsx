import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  Search, 
  Filter, 
  MoreVertical, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Zap,
  MessageSquare,
  ArrowRight,
  Download,
  Eye,
  FileArchive
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { getAIReports, uploadAIReport } from '../../utils/db';
import { useAuth } from '../../context/AuthContext';

export default function ReportCenter() {
  const { user } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [newReport, setNewReport] = useState({ title: '', category: 'מכירות' });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    const data = await getAIReports();
    setReports(data);
    setLoading(false);
  };

  const handleUpload = async () => {
    if (!newReport.title) return;
    setIsUploading(false);
    setLoading(true);
    await uploadAIReport({
      title: newReport.title,
      category: newReport.category,
      author: user?.name || 'User'
    });
    await fetchReports();
  };

  const downloadAllAsZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder("workrocks-reports");
      
      reports.forEach(report => {
        const content = `
Report Title: ${report.title}
Category: ${report.category}
Date: ${report.date}
Author: ${report.author}
Status: ${report.status}

---
This is a generated report summary from Workrocks AI Agents System.
        `;
        folder?.file(`${report.title.replace(/\s+/g, '_')}.txt`, content);
      });

      const blob = await zip.generateAsync({ type: "blob" });
      saveAs(blob, "workrocks-all-reports.zip");
    } catch (error) {
      console.error("Error creating ZIP:", error);
    } finally {
      setIsZipping(false);
    }
  };

  const downloadSingleAsZip = async (report: any) => {
    try {
      const zip = new JSZip();
      const content = `
Report Title: ${report.title}
Category: ${report.category}
Date: ${report.date}
Author: ${report.author}
Status: ${report.status}

---
Detailed AI Analysis Summary:
- Key Insight: Growth of 15% in sales compared to last month.
- Action Recommendation: Increase LinkedIn budget by 20%.
- Weak Point: Response time on weekends is 40% slower.
      `;
      zip.file(`${report.title.replace(/\s+/g, '_')}.txt`, content);
      const blob = await zip.generateAsync({ type: "blob" });
      saveAs(blob, `${report.title.replace(/\s+/g, '_')}.zip`);
    } catch (error) {
      console.error("Error creating single ZIP:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="חפש דוחות..."
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium w-64 outline-none focus:border-blue-500 transition"
            />
          </div>
          <button className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition">
            <Filter className="w-4 h-4" />
            סינון
          </button>
          <button 
            onClick={downloadAllAsZip}
            disabled={isZipping}
            className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl text-sm font-bold text-amber-700 hover:bg-amber-100 transition disabled:opacity-50"
          >
            <FileArchive className={`w-4 h-4 ${isZipping ? 'animate-pulse' : ''}`} />
            {isZipping ? 'מכין קובץ...' : 'הורד הכל כ-ZIP'}
          </button>
        </div>
        <button 
          onClick={() => setIsUploading(true)}
          className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition shadow-lg shadow-blue-200"
        >
          <Upload className="w-4 h-4" />
          העלה דוח חדש
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-right">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">שם הדוח</th>
              <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">קטגוריה</th>
              <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">תאריך</th>
              <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">סטטוס ניתוח</th>
              <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">פעולות</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </td>
              </tr>
            ) : reports.map((report) => (
              <tr key={report.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{report.title}</p>
                      <p className="text-xs text-slate-400 font-medium">הועלה ע"י {report.author}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold">
                    {report.category}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-bold text-slate-500">
                  {report.date}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {report.status === 'analyzed' ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                        <span className="text-xs font-bold text-emerald-600">נותח בהצלחה</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4 text-amber-500" />
                        <span className="text-xs font-bold text-amber-600">ממתין לניתוח</span>
                      </>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => setSelectedReport(report)}
                      className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition"
                      title="ניתוח AI"
                    >
                      <Zap className="w-4 h-4" />
                    </button>
                    <button className="p-2 hover:bg-slate-100 text-slate-600 rounded-lg transition" title="צפייה">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => downloadSingleAsZip(report)}
                      className="p-2 hover:bg-amber-50 text-amber-600 rounded-lg transition" 
                      title="הורד כ-ZIP"
                    >
                      <FileArchive className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Analysis Modal Placeholder */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReport(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            ></motion.div>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900">ניתוח AI חכם</h3>
                    <p className="text-slate-500 font-bold">{selectedReport.title}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedReport(null)}
                  className="p-2 hover:bg-slate-200 rounded-xl transition text-slate-400"
                >
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>

              <div className="p-8 overflow-y-auto space-y-8">
                <div className="grid grid-cols-3 gap-6">
                  <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                    <p className="text-xs font-black text-emerald-600 uppercase tracking-wider mb-2">תובנה מרכזית</p>
                    <p className="text-sm font-bold text-slate-900">גידול של 15% במכירות לעומת חודש קודם, בעיקר בזכות קמפיין החורף.</p>
                  </div>
                  <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                    <p className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">המלצת פעולה</p>
                    <p className="text-sm font-bold text-slate-900">מומלץ להגדיל תקציב ב-LinkedIn ב-20% לאור ROI גבוה.</p>
                  </div>
                  <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
                    <p className="text-xs font-black text-amber-600 uppercase tracking-wider mb-2">נקודת תורפה</p>
                    <p className="text-sm font-bold text-slate-900">זמן תגובה ללידים בשישי-שבת איטי ב-40% מהממוצע.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-black text-slate-900 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-blue-600" />
                    פירוט הניתוח
                  </h4>
                  <div className="bg-slate-50 p-6 rounded-2xl text-slate-700 leading-relaxed font-medium">
                    <p className="mb-4">מבוסס על הנתונים בדוח, סוכן המכירות מזהה מגמה חיובית במגזר הנדל"ן. הלידים המגיעים מהאתר איכותיים יותר ב-25% מלידים המגיעים משיחות קרות.</p>
                    <blockquote className="border-r-4 border-blue-500 pr-4 my-4 italic text-slate-500">
                      "שיעור ההמרה הכולל עומד על 4.2%, שיפור משמעותי מהחודש הקודם (3.1%)."
                    </blockquote>
                    <p>הסוכן ממליץ להעביר את סוכן המכירות 'אלכס' לטיפול בלעדי בלידים מהאתר כדי למקסם את הפוטנציאל.</p>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
                <button className="px-6 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition">הורד דוח מלא</button>
                <button className="px-6 py-2 rounded-xl font-bold bg-blue-600 text-white shadow-lg shadow-blue-200 hover:bg-blue-700 transition">שתף עם הצוות</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Upload Modal Placeholder */}
      <AnimatePresence>
        {isUploading && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsUploading(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            ></motion.div>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl relative z-10 p-8"
            >
              <h3 className="text-2xl font-black text-slate-900 mb-2">העלאת דוח חדש</h3>
              <p className="text-slate-500 font-medium mb-8">העלה קובץ PDF, Excel או CSV לניתוח AI</p>
              
              <div className="border-2 border-dashed border-slate-200 rounded-3xl p-12 flex flex-col items-center gap-4 hover:border-blue-500 hover:bg-blue-50 transition-all cursor-pointer group">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                  <Upload className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-slate-900">גרור קובץ לכאן</p>
                  <p className="text-sm text-slate-400 font-medium">או לחץ לבחירת קובץ</p>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2">שם הדוח</label>
                  <input 
                    type="text"
                    value={newReport.title}
                    onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                    className="w-full p-3 bg-slate-50 border-transparent rounded-xl font-bold outline-none focus:bg-white focus:border-blue-500 transition"
                    placeholder="לדוגמה: דוח מכירות מרץ"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2">קטגוריה</label>
                  <select 
                    value={newReport.category}
                    onChange={(e) => setNewReport({ ...newReport, category: e.target.value })}
                    className="w-full p-3 bg-slate-50 border-transparent rounded-xl font-bold outline-none focus:bg-white focus:border-blue-500 transition"
                  >
                    <option>מכירות</option>
                    <option>שיווק</option>
                    <option>כספים</option>
                    <option>תפעול</option>
                  </select>
                </div>
                <button 
                  onClick={handleUpload}
                  className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-blue-200 hover:bg-blue-700 transition"
                >
                  העלה והתחל ניתוח
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
