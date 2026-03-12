import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-gray-900 text-white py-20 px-6 text-center">
      <div className="max-w-4xl mx-auto">
        <div className="text-4xl font-black mb-10 tracking-widest" style={{ fontFamily: 'Montserrat, sans-serif' }}>WORKROCKS</div>
        
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 mb-12 text-sm uppercase font-bold text-gray-400">
          <a href="#" className="hover:text-white transition-colors">{t.footer.privacy}</a>
          <a href="#" className="hover:text-white transition-colors">{t.footer.terms}</a>
          <a href="#" className="hover:text-white transition-colors">{t.footer.contact}</a>
        </div>
        
        <div className="w-24 h-1 bg-blue-600 mx-auto mb-10 opacity-50"></div>
        
        <p className="text-gray-400 italic mb-8 text-lg font-light max-w-2xl mx-auto">
          {t.footer.quote}
        </p>
        
        <a href="mailto:zaks.natali@gmail.com" className="inline-block text-blue-400 font-bold hover:text-blue-300 transition-colors text-lg mb-16">
          zaks.natali@gmail.com
        </a>
        
        <div className="text-gray-600 text-xs tracking-wider">
          {t.footer.copyright}
        </div>
      </div>
    </footer>
  );
}
