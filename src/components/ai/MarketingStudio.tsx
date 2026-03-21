import React, { useState, useEffect } from 'react';
import { 
  Palette, 
  Type, 
  Image as ImageIcon, 
  Video, 
  Zap, 
  Share2, 
  Download, 
  RefreshCw,
  MessageSquare,
  Layout,
  Sparkles,
  CheckCircle,
  Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { generateMarketingContent } from '../../services/geminiService';
import { saveAIMarketingContent, getAIMarketingHistory } from '../../utils/db';

export default function MarketingStudio() {
  const [activeTool, setActiveTool] = useState('text');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [language, setLanguage] = useState('עברית');
  const [tone, setTone] = useState('מקצועי');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    const data = await getAIMarketingHistory();
    setHistory(data);
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    try {
      const fullPrompt = `Generate ${activeTool} marketing content in ${language} with a ${tone} tone based on this description: ${prompt}`;
      const result = await generateMarketingContent(fullPrompt);
      setGeneratedResult(result);
      
      await saveAIMarketingContent({
        type: activeTool,
        prompt,
        result,
        language,
        tone
      });
      await fetchHistory();
    } catch (error) {
      console.error('Generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const tools = [
    { id: 'text', label: 'כתיבת תוכן', icon: Type, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'image', label: 'יצירת תמונות', icon: ImageIcon, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'video', label: 'אנימציה ווידאו', icon: Video, color: 'text-amber-600', bg: 'bg-amber-50' },
    { id: 'social', label: 'פוסטים חברתיים', icon: Share2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Tools & Input Area */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-500" />
            מה תרצה ליצור היום?
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {tools.map((tool) => (
              <button
                key={tool.id}
                onClick={() => setActiveTool(tool.id)}
                className={`p-4 rounded-2xl flex flex-col items-center gap-3 transition-all ${
                  activeTool === tool.id 
                    ? 'bg-slate-900 text-white shadow-xl scale-105' 
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${activeTool === tool.id ? 'bg-white/10' : tool.bg}`}>
                  <tool.icon className={`w-5 h-5 ${activeTool === tool.id ? 'text-white' : tool.color}`} />
                </div>
                <span className="text-xs font-bold">{tool.label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="תאר את התוכן שברצונך ליצור... (למשל: פוסט לפייסבוק על ועידת הנדלן 2026 בנימה מקצועית)"
              className="w-full h-40 p-6 bg-slate-50 border-transparent rounded-2xl font-medium text-slate-700 outline-none focus:bg-white focus:border-blue-500 transition-all resize-none"
            ></textarea>
            
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-slate-100 border-none rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 outline-none"
                >
                  <option>עברית</option>
                  <option>English</option>
                  <option>Русский</option>
                </select>
                <select 
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="bg-slate-100 border-none rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 outline-none"
                >
                  <option>מקצועי</option>
                  <option>יצירתי</option>
                  <option>מכירתי</option>
                  <option>מצחיק</option>
                </select>
              </div>
              <button 
                onClick={handleGenerate}
                disabled={isGenerating || !prompt}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl font-black transition shadow-lg ${
                  isGenerating || !prompt 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                }`}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    יוצר...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    צור תוכן
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Output Preview Area */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 min-h-[300px] flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h4 className="font-black text-slate-900 uppercase tracking-tight text-sm">תצוגה מקדימה</h4>
            <div className="flex gap-2">
              <button className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-400">
                <Download className="w-4 h-4" />
              </button>
              <button className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-400">
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="flex-grow flex items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50/50">
            {!isGenerating && !generatedResult ? (
              <div className="text-center space-y-2">
                <Layout className="w-12 h-12 text-slate-200 mx-auto" />
                <p className="text-slate-400 font-bold">התוכן שייוצר יופיע כאן</p>
              </div>
            ) : isGenerating ? (
              <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="text-blue-600 font-black animate-pulse">הסוכן השיווקי עובד על זה...</p>
              </div>
            ) : (
              <div className="p-8 w-full">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 max-w-lg mx-auto overflow-auto max-h-[400px]">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-blue-900 flex items-center justify-center text-white font-black text-xs">WR</div>
                    <div>
                      <p className="font-bold text-sm">Workrocks</p>
                      <p className="text-[10px] text-slate-400 font-bold">Just now • AI Generated</p>
                    </div>
                  </div>
                  <div className="text-sm text-slate-700 leading-relaxed mb-4 whitespace-pre-wrap">
                    {generatedResult}
                  </div>
                  {activeTool === 'image' && (
                    <div className="aspect-video bg-slate-100 rounded-lg mb-4 flex items-center justify-center">
                      <ImageIcon className="w-12 h-12 text-slate-200" />
                    </div>
                  )}
                  <button className="w-full py-2 bg-blue-600 text-white rounded-lg font-bold text-sm">העתק תוכן</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar - History & Templates */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-black text-slate-900 mb-6">היסטוריית יצירות</h3>
          <div className="space-y-4">
            {history.map((item) => (
              <div 
                key={item.id} 
                onClick={() => setGeneratedResult(item.result)}
                className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-2xl transition cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                  {item.type === 'text' ? <Type className="w-5 h-5" /> : 
                   item.type === 'image' ? <ImageIcon className="w-5 h-5" /> :
                   item.type === 'video' ? <Video className="w-5 h-5" /> :
                   <Share2 className="w-5 h-5" />}
                </div>
                <div className="overflow-hidden">
                  <p className="font-bold text-sm text-slate-900 truncate">{item.prompt}</p>
                  <p className="text-xs text-slate-400 font-medium">{item.time} • {item.language}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-3 text-sm font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition">
            צפה בכל ההיסטוריה
          </button>
        </div>

        <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl">
          <h3 className="font-bold mb-4">ממתין לאישור</h3>
          <div className="space-y-4">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase text-amber-400">קמפיין אימייל</span>
                <Clock className="w-3 h-3 text-slate-500" />
              </div>
              <p className="text-xs font-bold mb-3">ניוזלטר חודשי ללקוחות VIP</p>
              <div className="flex gap-2">
                <button className="flex-grow py-1.5 bg-blue-600 rounded-lg text-[10px] font-black">בדוק ואשר</button>
                <button className="px-3 py-1.5 bg-white/10 rounded-lg text-[10px] font-black">ערוך</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
