import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Language } from '../translations';

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50 py-4 px-6 md:px-12 flex justify-between items-center">
      <div className="flex items-center gap-4">
        <Link to="/" className="text-3xl font-black text-blue-900 tracking-tighter" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          WORKROCKS
        </Link>
      </div>
      
      <div className="hidden lg:flex gap-8 font-bold text-gray-700 uppercase text-sm items-center">
        <Link to="/" className="hover:text-blue-600 transition">{t.nav.about}</Link>
        <Link to="/#help-form" className="hover:text-blue-600 transition">{t.nav.getHelp}</Link>
        <Link to="/housing" className="hover:text-blue-600 transition">{t.nav.housing}</Link>
        <Link to="/conference-2026" className="hover:text-blue-600 transition">{t.nav.conference}</Link>
        <Link to="/join/expert" className="hover:text-blue-600 transition">{t.nav.joinExpert}</Link>
        <Link to="/login" className="bg-blue-900 text-white px-4 py-2 rounded-full hover:bg-blue-800 transition">{t.nav.login}</Link>
      </div>

      <div className="flex items-center gap-2 flex-wrap justify-end">
        {(['HE', 'EN', 'RU', 'FR', 'ES'] as Language[]).map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={`px-2 py-1 border rounded font-bold transition text-xs sm:text-sm ${
              lang === l 
                ? 'bg-blue-900 text-white border-blue-900' 
                : 'hover:bg-blue-50 hover:text-blue-900 border-gray-200 text-gray-600'
            }`}
          >
            {l}
          </button>
        ))}
      </div>
    </nav>
  );
}
