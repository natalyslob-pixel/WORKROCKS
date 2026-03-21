import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, FileText, Trash2, Box, Eye, Edit3, Share2, Download, ChevronRight, Info, Plus, CheckCircle, X, LayoutGrid } from 'lucide-react';
import VirtualTourViewer, { Room } from '../components/RealEstate/VirtualTourViewer';
import { useLanguage } from '../context/LanguageContext';

const VirtualTour: React.FC = () => {
  const { t, dir } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showViewer, setShowViewer] = useState(false);
  const [rooms, setRooms] = useState<Room[]>([
    { id: 'living-room', name: 'Living Room', x: 0, z: 0, width: 6, depth: 4, height: 2.8 },
    { id: 'bedroom-1', name: 'Bedroom 1', x: -4.5, z: 0, width: 3, depth: 3.5, height: 2.8 },
    { id: 'bedroom-2', name: 'Bedroom 2', x: 4.5, z: 0, width: 3, depth: 3.5, height: 2.8 },
    { id: 'kitchen', name: 'Kitchen', x: 0, z: -4.5, width: 3.5, depth: 2.5, height: 2.8 },
    { id: 'bathroom', name: 'Bathroom', x: -3.5, z: -4.5, width: 2.5, depth: 2.5, height: 2.8 },
  ]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      processFile(selectedFile);
    }
  };

  const processFile = (selectedFile: File) => {
    setIsUploading(true);
    // Simulate upload
    setTimeout(() => {
      setIsUploading(false);
      setIsProcessing(true);
      // Simulate AI processing of the floor plan
      setTimeout(() => {
        setIsProcessing(false);
        setShowViewer(true);
      }, 2500);
    }, 1500);
  };

  const reset = () => {
    setFile(null);
    setShowViewer(false);
    setIsUploading(false);
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] pt-24 pb-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl font-black text-blue-900 mb-2 uppercase tracking-tight"
            >
              {t.hero.virtualTourBtn}
            </motion.h1>
            <p className="text-gray-500 font-medium">
              העלה תוכנית דירה וקבל המחשה תלת־ממדית אינטראקטיבית
            </p>
          </div>
          
          <div className="flex gap-3">
            {showViewer && (
              <>
                <button className="flex items-center gap-2 px-6 py-3 bg-white text-blue-900 font-bold rounded-xl shadow-sm border border-gray-100 hover:bg-gray-50 transition-all">
                  <Edit3 size={18} />
                  ערוך קירות
                </button>
                <button className="flex items-center gap-2 px-6 py-3 bg-blue-900 text-white font-bold rounded-xl shadow-lg hover:bg-blue-800 transition-all">
                  <Share2 size={18} />
                  שתף סיור
                </button>
              </>
            )}
          </div>
        </div>

        {!showViewer ? (
          <div className="max-w-3xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl shadow-xl border border-gray-100 p-12 text-center"
            >
              <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-8">
                <Box size={48} />
              </div>
              
              <h2 className="text-2xl font-bold text-blue-900 mb-4">
                הפוך תוכנית דו-ממדית לסיור 3D
              </h2>
              <p className="text-gray-500 mb-10 max-w-md mx-auto leading-relaxed">
                העלה קובץ JPG, PNG, PDF או SVG של תוכנית הדירה שלך. המערכת תנתח את הקווים ותייצר מודל תלת-ממדי נקי ויוקרתי באופן אוטומטי.
              </p>

              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-12 transition-all cursor-pointer group ${
                  isUploading || isProcessing ? 'border-blue-300 bg-blue-50/30' : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50/10'
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden" 
                  accept=".jpg,.jpeg,.png,.pdf,.svg"
                />
                
                <AnimatePresence mode="wait">
                  {isUploading ? (
                    <motion.div 
                      key="uploading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center"
                    >
                      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                      <p className="text-blue-900 font-bold">מעלה קובץ...</p>
                    </motion.div>
                  ) : isProcessing ? (
                    <motion.div 
                      key="processing"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center"
                    >
                      <div className="flex gap-2 mb-4">
                        <motion.div 
                          animate={{ scale: [1, 1.2, 1] }} 
                          transition={{ repeat: Infinity, duration: 1 }}
                          className="w-3 h-3 bg-blue-600 rounded-full"
                        ></motion.div>
                        <motion.div 
                          animate={{ scale: [1, 1.2, 1] }} 
                          transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                          className="w-3 h-3 bg-blue-600 rounded-full"
                        ></motion.div>
                        <motion.div 
                          animate={{ scale: [1, 1.2, 1] }} 
                          transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                          className="w-3 h-3 bg-blue-600 rounded-full"
                        ></motion.div>
                      </div>
                      <p className="text-blue-900 font-bold">מנתח תוכנית ומייצר מודל 3D...</p>
                      <p className="text-gray-400 text-sm mt-2">זיהוי קירות, פתחים וחלוקה לחללים</p>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center"
                    >
                      <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <Upload size={32} />
                      </div>
                      <p className="text-lg font-bold text-blue-900 mb-2">לחץ להעלאת תוכנית</p>
                      <p className="text-gray-400 text-sm">גרור לכאן קובץ או לחץ לבחירה</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex flex-col items-center p-4">
                  <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-3">
                    <CheckCircle size={20} />
                  </div>
                  <h4 className="font-bold text-blue-900 text-sm mb-1">זיהוי אוטומטי</h4>
                  <p className="text-xs text-gray-400">המרה מהירה מדו-ממד לתלת-ממד</p>
                </div>
                <div className="flex flex-col items-center p-4">
                  <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-3">
                    <CheckCircle size={20} />
                  </div>
                  <h4 className="font-bold text-blue-900 text-sm mb-1">עיצוב יוקרתי</h4>
                  <p className="text-xs text-gray-400">תצוגה נקייה בגווני לבן ושמנת</p>
                </div>
                <div className="flex flex-col items-center p-4">
                  <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-3">
                    <CheckCircle size={20} />
                  </div>
                  <h4 className="font-bold text-blue-900 text-sm mb-1">אינטראקטיביות</h4>
                  <p className="text-xs text-gray-400">סיור מלא, זום וסיבוב חופשי</p>
                </div>
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden h-[700px] relative"
              >
                <VirtualTourViewer rooms={rooms} />
                
                <div className="absolute top-6 right-6 flex flex-col gap-3">
                  <button className="w-12 h-12 bg-white/90 backdrop-blur-md text-blue-900 rounded-xl shadow-lg border border-gray-100 flex items-center justify-center hover:bg-white transition-all">
                    <Eye size={20} />
                  </button>
                  <button className="w-12 h-12 bg-white/90 backdrop-blur-md text-blue-900 rounded-xl shadow-lg border border-gray-100 flex items-center justify-center hover:bg-white transition-all">
                    <LayoutGrid size={20} />
                  </button>
                  <button className="w-12 h-12 bg-white/90 backdrop-blur-md text-blue-900 rounded-xl shadow-lg border border-gray-100 flex items-center justify-center hover:bg-white transition-all">
                    <Download size={20} />
                  </button>
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-black text-blue-900 uppercase tracking-tight">רשימת חללים</h3>
                  <button className="text-blue-600 hover:text-blue-700">
                    <Plus size={20} />
                  </button>
                </div>
                
                <div className="space-y-3">
                  {rooms.map((room) => (
                    <div key={room.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-200 transition-all cursor-pointer group">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="font-bold text-blue-900 text-sm">{room.name}</span>
                      </div>
                      <span className="text-xs text-gray-400 group-hover:text-blue-500 transition-colors">
                        {room.width}x{room.depth}m
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-8 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">מאפייני תצוגה</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">גובה קירות</span>
                      <span className="text-sm font-bold text-blue-900">2.8m</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">צבע קירות</span>
                      <div className="w-6 h-6 bg-[#fafafa] border border-gray-200 rounded-md shadow-sm"></div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">צבע רצפה</span>
                      <div className="w-6 h-6 bg-[#f3f3f3] border border-gray-200 rounded-md shadow-sm"></div>
                    </div>
                  </div>
                </div>
              </motion.div>

              <button 
                onClick={reset}
                className="w-full py-4 bg-gray-100 text-gray-500 font-bold rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all flex items-center justify-center gap-2"
              >
                <Trash2 size={18} />
                הסר תוכנית והתחל מחדש
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VirtualTour;
