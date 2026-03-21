import React, { useState, useEffect } from 'react';
import { getWebsites } from '../utils/db';
import { motion } from 'motion/react';
import { ExternalLink, Video, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function OurClients() {
  const [websites, setWebsites] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchWebsites = async () => {
      const data = await getWebsites();
      setWebsites(data);
    };
    fetchWebsites();
  }, []);

  const categories = ['all', 'עורכי דין', 'רואי חשבון', 'מסעדות', 'נדל"ן', 'קוסמטיקה', 'שירותים טכנולוגיים'];

  const filteredWebsites = filter === 'all' 
    ? websites 
    : websites.filter(w => w.category === filter || w.category.includes(filter));

  if (websites.length === 0) return null;

  return (
    <section className="py-24 px-6 bg-white" id="our-clients">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-blue-900 mb-4 uppercase tracking-tight">הלקוחות שלנו</h2>
          <p className="text-slate-500 font-bold text-lg">הצטרפו למאות עסקים שכבר בנו אתר עם WORKROCKS AI</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-2 rounded-full font-bold transition-all ${
                filter === cat ? 'bg-blue-900 text-white shadow-lg' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? 'הכל' : cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredWebsites.map((site) => (
            <motion.div
              key={site.id}
              whileHover={{ y: -10 }}
              className="bg-slate-50 rounded-[2.5rem] overflow-hidden shadow-xl border border-slate-100 group"
            >
              <div className="h-48 bg-blue-900 relative flex items-center justify-center text-white p-8 overflow-hidden">
                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                <h3 className="text-3xl font-black text-center relative z-10">{site.companyName}</h3>
                <div className="absolute top-4 right-4 bg-amber-500 text-blue-900 px-3 py-1 rounded-full text-xs font-black">
                  {site.category}
                </div>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <Link 
                    to={`/site/${site.id}`}
                    className="flex items-center gap-2 text-blue-600 font-black hover:text-blue-800 transition"
                  >
                    <span>צפה באתר</span>
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>

                <div className="pt-6 border-t border-slate-200 space-y-4">
                  <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    לקוחות ממליצים
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <a 
                      href={site.videoServices} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 bg-white p-3 rounded-xl border border-slate-200 hover:border-blue-400 transition group/v"
                    >
                      <Video className="w-4 h-4 text-blue-600" />
                      <span className="text-xs font-bold text-slate-600">סרטון שירות</span>
                    </a>
                    <a 
                      href={site.videoWorkrocks} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 bg-white p-3 rounded-xl border border-slate-200 hover:border-amber-400 transition group/v"
                    >
                      <Video className="w-4 h-4 text-amber-600" />
                      <span className="text-xs font-bold text-slate-600">המלצה על WR</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
