import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Building2, GraduationCap, Home as HomeIcon, ArrowRight, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useLocation, Link } from 'react-router-dom';

export default function Home() {
  const { dir, t } = useLanguage();
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#help-form') {
      const element = document.getElementById('help-form');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location]);

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <>
      {/* Hero Section */}
      <section className="hero-gradient text-white py-24 px-6 text-center relative overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >
          <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight uppercase" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {t.hero.title}
          </h1>
          <p className="text-xl md:text-2xl mb-12 text-blue-100 max-w-4xl mx-auto leading-relaxed font-light">
            {t.hero.subtitle}
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <a href="#help-form" className="bg-white text-blue-900 px-10 py-4 rounded-full font-black text-lg hover:scale-105 transition shadow-xl uppercase inline-block">
              {t.hero.getHelpBtn}
            </a>
            <Link to="/conference-2026" className="border-2 border-white text-white px-10 py-4 rounded-full font-black text-lg hover:bg-white hover:text-blue-900 transition uppercase inline-block">
              {t.hero.conferenceBtn}
            </Link>
          </div>
        </motion.div>
        
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-1/2 h-1/2 rounded-full bg-blue-400 blur-3xl"></div>
        </div>
      </section>

      {/* Profiles Grid */}
      <section id="profiles" className="py-24 px-6 max-w-7xl mx-auto">
        <motion.h2 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-3xl font-black text-center mb-16 uppercase text-blue-900 tracking-wide"
        >
          {t.profiles.title}
        </motion.h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Business */}
          <motion.div 
            whileHover={{ y: -8 }}
            className="bg-white p-10 rounded-3xl shadow-xl border-t-8 border-blue-600 transition-all duration-300 group"
          >
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors duration-300">
              <Building2 className="w-8 h-8 text-blue-600 group-hover:text-white transition-colors duration-300" />
            </div>
            <h3 className="text-2xl font-black mb-4 text-gray-900">{t.profiles.business.title}</h3>
            <p className="text-gray-600 leading-relaxed mb-8 min-h-[80px]">{t.profiles.business.desc}</p>
            <button className="text-blue-700 font-bold hover:text-blue-900 flex items-center gap-2 group/btn">
              {t.profiles.business.btn.replace(' \u2192', '').replace(' \u2190', '')}
              <ArrowIcon className={`w-4 h-4 transition-transform ${dir === 'rtl' ? 'group-hover/btn:-translate-x-1' : 'group-hover/btn:translate-x-1'}`} />
            </button>
          </motion.div>

          {/* Senior Advisor */}
          <motion.div 
            whileHover={{ y: -8 }}
            className="bg-white p-10 rounded-3xl shadow-xl border-t-8 border-amber-500 transition-all duration-300 group"
          >
            <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-500 transition-colors duration-300">
              <GraduationCap className="w-8 h-8 text-amber-500 group-hover:text-white transition-colors duration-300" />
            </div>
            <h3 className="text-2xl font-black mb-4 text-gray-900">{t.profiles.advisor.title}</h3>
            <p className="text-gray-600 leading-relaxed mb-8 min-h-[80px]">{t.profiles.advisor.desc}</p>
            <Link to="/join/expert" className="text-amber-600 font-bold hover:text-amber-700 flex items-center gap-2 group/btn">
              {t.profiles.advisor.btn.replace(' \u2192', '').replace(' \u2190', '')}
              <ArrowIcon className={`w-4 h-4 transition-transform ${dir === 'rtl' ? 'group-hover/btn:-translate-x-1' : 'group-hover/btn:translate-x-1'}`} />
            </Link>
          </motion.div>

          {/* Housing */}
          <motion.div 
            whileHover={{ y: -8 }}
            className="bg-white p-10 rounded-3xl shadow-xl border-t-8 border-emerald-600 transition-all duration-300 group"
          >
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-600 transition-colors duration-300">
              <HomeIcon className="w-8 h-8 text-emerald-600 group-hover:text-white transition-colors duration-300" />
            </div>
            <h3 className="text-2xl font-black mb-4 text-gray-900">{t.profiles.housing.title}</h3>
            <p className="text-gray-600 leading-relaxed mb-8 min-h-[80px]">{t.profiles.housing.desc}</p>
            <Link to="/housing" className="text-emerald-700 font-bold hover:text-emerald-800 flex items-center gap-2 group/btn">
              {t.profiles.housing.btn.replace(' \u2192', '').replace(' \u2190', '')}
              <ArrowIcon className={`w-4 h-4 transition-transform ${dir === 'rtl' ? 'group-hover/btn:-translate-x-1' : 'group-hover/btn:translate-x-1'}`} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Forms Section */}
      <section id="help-form" className="py-24 bg-blue-50/50 px-6 border-t border-blue-100">
        <div className="max-w-3xl mx-auto bg-white p-8 md:p-12 rounded-[2rem] shadow-2xl border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-blue-400"></div>
          
          <h2 className="text-3xl font-black mb-10 text-blue-900 border-b border-gray-100 pb-6 tracking-tight">
            {t.form.title}
          </h2>
          
          <form action="https://formspree.io/f/zaks.natali@gmail.com" method="POST" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600 ml-1">{t.form.name}</label>
                <input type="text" name="name" placeholder={t.form.name} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600 ml-1">{t.form.email}</label>
                <input type="email" name="email" placeholder={t.form.email} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all" required />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600 ml-1">Profession</label>
                <select name="profession" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-medium text-gray-700 appearance-none cursor-pointer">
                  {t.form.professions.map((prof, idx) => (
                    <option key={idx} value={prof}>{prof}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600 ml-1">{t.form.city}</label>
                <input type="text" name="city" placeholder={t.form.city} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all" />
              </div>
            </div>
            
            <div className="space-y-2 pt-2">
              <label className="text-sm font-bold text-gray-600 ml-1">Details</label>
              <textarea name="description" rows={5} placeholder={t.form.desc} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all resize-none"></textarea>
            </div>
            
            <button type="submit" className="w-full bg-blue-900 text-white py-5 rounded-xl font-black text-lg hover:bg-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 mt-4">
              {t.form.submit}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
