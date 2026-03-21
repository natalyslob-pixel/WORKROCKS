import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

export default function HomeButton() {
  const location = useLocation();
  const { t, dir } = useLanguage();
  
  // Don't show on home page
  if (location.pathname === '/') return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.5, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.5, y: 20 }}
        className={`fixed bottom-8 ${dir === 'rtl' ? 'left-8' : 'right-8'} z-[999]`}
      >
        <Link
          to="/"
          className="flex items-center gap-2 bg-blue-900 text-white px-4 py-3 rounded-full shadow-2xl hover:bg-blue-800 transition-all group border-2 border-white/20 backdrop-blur-sm"
        >
          <Home className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span className="font-bold text-sm pr-1">{t.nav.home}</span>
        </Link>
      </motion.div>
    </AnimatePresence>
  );
}
