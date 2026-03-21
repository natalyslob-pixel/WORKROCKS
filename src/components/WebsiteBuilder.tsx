import React, { useState } from 'react';
import { X, Loader2, Video, Link as LinkIcon, CheckCircle2, Globe } from 'lucide-react';
import { generateWebsiteContent } from '../services/geminiService';
import { saveWebsite } from '../utils/db';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

interface WebsiteBuilderProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WebsiteBuilder({ isOpen, onClose }: WebsiteBuilderProps) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [video1, setVideo1] = useState({ type: 'link', value: '' });
  const [video2, setVideo2] = useState({ type: 'link', value: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGenerate = async () => {
    if (!description.trim()) return;
    setIsGenerating(true);
    try {
      const content = await generateWebsiteContent(description);
      setGeneratedContent(content);
      setStep(2);
    } catch (error) {
      alert('אירעה שגיאה ביצירת האתר. אנא נסה שוב.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFinalize = async () => {
    if (!video1.value || !video2.value) return;
    setIsSubmitting(true);
    try {
      const websiteData = {
        id: `site_${Date.now()}`,
        userId: user?.uid,
        companyName: generatedContent.companyName,
        category: generatedContent.category,
        pages: generatedContent.pages,
        videoServices: video1.value,
        videoWorkrocks: video2.value,
        status: 'live'
      };
      await saveWebsite(websiteData);
      setStep(4);
    } catch (error) {
      alert('אירעה שגיאה בשמירת האתר.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-md" dir="rtl">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="bg-blue-900 text-white p-4 md:p-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Globe className="w-6 h-6 text-amber-400" />
            <h2 className="text-2xl font-black">בנה אתר עם WORKROCKS AI</h2>
          </div>
          <button onClick={onClose} className="hover:bg-white/20 p-2 rounded-full transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 md:p-8 overflow-y-auto flex-1">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-black text-blue-900">תאר את האתר שאתה רוצה שנבנה או נעדכן</h3>
                  <p className="text-slate-500 font-medium text-sm">הבינה המלאכותית שלנו תייצר עבורך אתר מקצועי בתוך שניות</p>
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="לדוגמה: אתר למשרד עורכי דין המתמחה בנדלן, עם דגש על שירות אישי ומקצועיות..."
                  className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-3xl outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-600 transition-all min-h-[200px] text-lg font-medium"
                />
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || !description.trim()}
                  className="w-full bg-blue-900 text-white py-5 rounded-2xl font-black text-xl hover:bg-blue-800 transition-all shadow-xl flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>מייצר אתר...</span>
                    </>
                  ) : (
                    <span>הפעל</span>
                  )}
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="space-y-6"
              >
                <div className="bg-emerald-50 p-6 rounded-3xl border-2 border-emerald-100 text-center">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                  <h3 className="text-xl font-black text-emerald-900">האתר נוצר בהצלחה!</h3>
                  <p className="text-emerald-700 font-bold">הכנו עבורך אתר עם 5 עמודים מקצועיים.</p>
                </div>

                <div className="space-y-4">
                  <div className="bg-blue-50 p-6 rounded-3xl border-2 border-blue-100">
                    <p className="text-blue-900 font-black mb-4">כדי להעלות את האתר לאוויר, אנא פרסם סרטון קצר המציג את השירותים של החברה שלך.</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={video1.value}
                        onChange={(e) => setVideo1({ ...video1, value: e.target.value })}
                        placeholder="הדבק קישור ליוטיוב או גוגל דרייב"
                        className="flex-1 p-4 bg-white border-2 border-blue-200 rounded-xl outline-none focus:border-blue-600 transition-all"
                      />
                      <button className="bg-blue-600 text-white px-4 rounded-xl hover:bg-blue-700 transition">
                        <Video className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => video1.value && setStep(3)}
                  disabled={!video1.value}
                  className="w-full bg-blue-900 text-white py-5 rounded-2xl font-black text-xl hover:bg-blue-800 transition-all shadow-xl disabled:opacity-50"
                >
                  המשך לשלב הבא
                </button>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="space-y-6"
              >
                <div className="bg-amber-50 p-6 rounded-3xl border-2 border-amber-100">
                  <p className="text-amber-900 font-black mb-4 text-center text-lg">אנא הוסף סרטון קצר אודות WORKROCKS.</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={video2.value}
                      onChange={(e) => setVideo2({ ...video2, value: e.target.value })}
                      placeholder="הדבק קישור לסרטון המלצה על WORKROCKS"
                      className="flex-1 p-4 bg-white border-2 border-amber-200 rounded-xl outline-none focus:border-amber-600 transition-all"
                    />
                    <button className="bg-amber-600 text-white px-4 rounded-xl hover:bg-amber-700 transition">
                      <LinkIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleFinalize}
                  disabled={isSubmitting || !video2.value}
                  className="w-full bg-blue-900 text-white py-5 rounded-2xl font-black text-xl hover:bg-blue-800 transition-all shadow-xl flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>מעלה את האתר...</span>
                    </>
                  ) : (
                    <span>העלה אתר לאוויר</span>
                  )}
                </button>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div 
                key="step4"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center space-y-6 py-8"
              >
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-16 h-16 text-emerald-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black text-blue-900">מזל טוב! האתר שלך באוויר</h3>
                  <p className="text-slate-600 font-bold text-lg">האתר שלך נוסף לרשימת הלקוחות שלנו וזמין לצפייה.</p>
                </div>
                <button
                  onClick={onClose}
                  className="bg-blue-900 text-white px-12 py-4 rounded-2xl font-black text-lg hover:bg-blue-800 transition-all shadow-xl"
                >
                  סגור וחזור למערכת
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
