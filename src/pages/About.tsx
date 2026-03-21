import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { CheckCircle2, Globe, Users, Lightbulb, TrendingUp, Code, Database } from 'lucide-react';

export default function About() {
  const { t, dir } = useLanguage();
  const content = t.aboutPage;

  if (!content) return null;

  const icons = [Globe, Lightbulb, Users, TrendingUp, Code, Database];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative py-20 bg-blue-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.2)_0%,transparent_50%)]" />
        </div>
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-black mb-8 tracking-tight"
          >
            {content.title}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl md:text-2xl font-light max-w-3xl leading-relaxed opacity-90"
          >
            {content.intro}
          </motion.p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
            <motion.div 
              initial={{ opacity: 0, x: dir === 'rtl' ? 20 : -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <div className="p-8 bg-blue-50 rounded-3xl border border-blue-100">
                <p className="text-xl text-blue-900 leading-relaxed font-medium">
                  {content.specialization}
                </p>
              </div>
              <div className="p-8 bg-stone-50 rounded-3xl border border-stone-100">
                <p className="text-xl text-stone-800 leading-relaxed">
                  {content.consulting}
                </p>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: dir === 'rtl' ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white p-8 rounded-3xl shadow-xl shadow-blue-900/5 border border-gray-100"
            >
              <h2 className="text-3xl font-black text-blue-900 mb-8">{content.offeringTitle}</h2>
              <ul className="space-y-6">
                {content.offerings.map((item: string, index: number) => {
                  const Icon = icons[index % icons.length];
                  return (
                    <motion.li 
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className="flex items-start gap-4"
                    >
                      <div className="mt-1 bg-blue-100 p-2 rounded-lg">
                        <Icon className="w-5 h-5 text-blue-900" />
                      </div>
                      <span className="text-lg text-gray-700 font-medium">{item}</span>
                    </motion.li>
                  );
                })}
              </ul>
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-24 text-center max-w-4xl mx-auto"
          >
            <div className="h-px bg-gradient-to-r from-transparent via-blue-200 to-transparent mb-12" />
            <p className="text-2xl md:text-4xl font-black text-blue-900 leading-tight italic">
              "{content.vision}"
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
