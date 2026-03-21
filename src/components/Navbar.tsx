import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Link, useLocation } from 'react-router-dom';
import { Globe, Menu, X, LogOut, User, ChevronRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const languages = [
    { code: 'he', name: 'עברית' },
    { code: 'en', name: 'English' },
    { code: 'ru', name: 'Русский' },
    { code: 'fr', name: 'Français' },
    { code: 'es', name: 'Español' }
  ];

  const navLinks = [
    { to: '/', label: t.nav.home },
    { to: '/about', label: t.nav.about },
    { to: '/housing', label: t.nav.housing },
    { to: '/real-estate', label: 'Real Estate' },
    { to: '/marketplace', label: 'Marketplace' },
    { to: '/conference-2026', label: t.nav.conference },
    ...(user?.role === 'admin' || user?.role === 'agent' ? [{ to: '/crm', label: t.nav.crm }] : []),
    ...(user?.role === 'client_user' || user?.role === 'client_admin' ? [{ to: '/portal', label: t.nav.portal }] : []),
    { to: '/agents', label: t.nav.agents }
  ];

  return (
    <nav className={`fixed top-0 left-0 w-full z-[100] transition-all duration-500 ${
      scrolled ? 'bg-enterprise-blue/95 backdrop-blur-xl py-4 shadow-2xl border-b border-white/10' : 'bg-enterprise-blue py-6 border-b border-white/5'
    }`}>
      <div className="flex justify-between items-center max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-12">
          <Link to="/" className="text-2xl md:text-3xl font-black tracking-tighter text-white flex items-center gap-3 group">
            <div className="w-10 h-10 bg-enterprise-gold rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-500 shadow-lg shadow-enterprise-gold/20">
              <span className="text-enterprise-blue text-xl font-black">W</span>
            </div>
            <span className="hidden sm:block">WORKROCKS</span>
          </Link>
          <div className="hidden xl:flex gap-8 font-black text-xs uppercase tracking-[0.2em]">
            {navLinks.map(link => (
              <Link 
                key={link.to} 
                to={link.to} 
                className={`transition-all duration-300 relative group ${
                  location.pathname === link.to ? 'text-enterprise-gold' : 'text-white/70 hover:text-white'
                }`}
              >
                {link.label}
                <span className={`absolute -bottom-2 left-0 h-0.5 bg-enterprise-gold transition-all duration-300 ${
                  location.pathname === link.to ? 'w-full' : 'w-0 group-hover:w-full'
                }`}></span>
              </Link>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-4 md:gap-6">
          <div className="hidden lg:flex items-center gap-4">
            <button className="white-button !px-6 !py-2.5 !text-xs">
              {t.hero.buildSiteBtn}
            </button>
            <button className="gold-button !px-6 !py-2.5 !text-xs">
              {t.hero.requestServiceBtn}
            </button>
          </div>

          <div className="relative group hidden md:block">
            <button className="flex items-center gap-2 bg-white/5 px-4 py-3 rounded-xl hover:bg-white/10 transition border border-white/10">
              <Globe className="w-4 h-4 text-enterprise-gold" />
              <span className="uppercase text-xs font-black tracking-widest">{language}</span>
            </button>
            <div className="absolute top-full right-0 mt-3 bg-white text-enterprise-blue rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 min-w-[180px] overflow-hidden border border-slate-100 p-2">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setLanguage(lang.code as any)}
                  className={`w-full text-left px-5 py-3 rounded-xl hover:bg-slate-50 transition font-black uppercase tracking-widest text-xs ${language === lang.code ? 'bg-slate-50 text-enterprise-gold' : 'text-slate-400'}`}
                >
                  {lang.name}
                </button>
              ))}
            </div>
          </div>

          {isAuthenticated ? (
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-3 text-enterprise-gold font-black bg-white/5 px-5 py-3 rounded-xl border border-white/10">
                <div className="w-6 h-6 bg-enterprise-gold/20 rounded-lg flex items-center justify-center">
                  <User className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs tracking-widest uppercase truncate max-w-[120px]">{user?.name || user?.email?.split('@')[0]}</span>
              </div>
              <button 
                onClick={logout}
                className="bg-rose-500/10 text-rose-400 p-3 rounded-xl hover:bg-rose-500/20 transition border border-rose-500/20 group"
                title="Logout"
              >
                <LogOut className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="hidden md:flex items-center gap-2 gold-button !px-6 !py-2.5 !text-xs">
              <ShieldCheck className="w-4 h-4" />
              {t.hero.loginBtn}
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button 
            className="xl:hidden p-3 hover:bg-white/5 rounded-xl transition border border-white/10 text-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="xl:hidden absolute top-full left-0 w-full bg-enterprise-blue/95 backdrop-blur-2xl border-t border-white/10 shadow-2xl py-12 px-8 flex flex-col gap-10 z-[100] max-h-[90vh] overflow-y-auto"
          >
            <div className="flex flex-col gap-6 font-black">
              {navLinks.map(link => (
                <Link 
                  key={link.to} 
                  to={link.to} 
                  className="text-2xl text-white hover:text-enterprise-gold transition-all duration-300 flex items-center justify-between group uppercase tracking-tighter"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                  <ChevronRight className="w-6 h-6 text-enterprise-gold opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />
                </Link>
              ))}
            </div>
            
            <div className="h-px bg-white/10 w-full"></div>
            
            <div className="flex flex-col gap-6">
              <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">Global Presence</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code as any);
                      setIsMenuOpen(false);
                    }}
                    className={`px-5 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${language === lang.code ? 'bg-enterprise-gold text-enterprise-blue shadow-xl shadow-enterprise-gold/20' : 'bg-white/5 text-white hover:bg-white/10 border border-white/10'}`}
                  >
                    {lang.name}
                  </button>
                ))}
              </div>
            </div>

            {isAuthenticated ? (
              <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4 text-enterprise-gold font-black p-6 bg-white/5 rounded-[2rem] border border-white/10">
                  <div className="w-12 h-12 bg-enterprise-gold/20 rounded-2xl flex items-center justify-center">
                    <User className="w-6 h-6" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-white/40 uppercase tracking-widest mb-1">Authenticated User</span>
                    <span className="text-lg tracking-tight truncate max-w-[200px]">{user?.name || user?.email}</span>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    logout();
                    setIsMenuOpen(false);
                  }}
                  className="w-full bg-rose-600 text-white py-6 rounded-[2rem] font-black text-center text-lg shadow-2xl shadow-rose-600/20 flex items-center justify-center gap-4 uppercase tracking-widest"
                >
                  <LogOut className="w-6 h-6" />
                  Terminate Session
                </button>
              </div>
            ) : (
              <Link 
                to="/login" 
                className="gold-button !py-6 !rounded-[2rem] !text-xl !tracking-[0.2em]"
                onClick={() => setIsMenuOpen(false)}
              >
                {t.hero.loginBtn}
              </Link>
            )}
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button className="white-button !py-5 !rounded-[2rem] !text-sm">
                {t.hero.buildSiteBtn}
              </button>
              <button className="gold-button !py-5 !rounded-[2rem] !text-sm">
                {t.hero.requestServiceBtn}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
