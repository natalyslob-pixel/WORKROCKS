import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, MapPin, Users, ArrowLeft, CheckCircle2, Image as ImageIcon, Camera } from 'lucide-react';
import { Link } from 'react-router-dom';
import { saveLead } from '../utils/db';
import DigitalFlipAlbum from '../components/DigitalFlipAlbum';

export default function Conference() {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const company = formData.get('company') as string;
    const message = formData.get('message') as string;

    saveLead({
      name,
      email,
      phone,
      topic: 'הרשמה לועידת 2026 מגורים',
      source: 'דף ועידה 2026'
    });

    const mailtoLink = `mailto:zaks.nataly@gmail.com?subject=הרשמה חדשה לועידת 2026 - ${name}&body=שם: ${name}%0D%0Aחברה: ${company}%0D%0Aטלפון: ${phone}%0D%0Aמייל: ${email}%0D%0Aהודעה: ${message}`;
    window.open(mailtoLink, '_blank');

    setIsSubmitted(true);
    e.currentTarget.reset();
  };

  return (
    <div className="min-h-screen bg-white" dir="rtl">
      {/* Hero */}
      <section className="bg-blue-900 text-white py-24 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-400 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 max-w-4xl mx-auto"
        >
          <Link to="/" className="inline-flex items-center gap-2 text-blue-200 hover:text-white mb-8 transition font-bold">
            <ArrowLeft className="w-5 h-5" />
            חזרה לדף הבית
          </Link>
          <h1 className="text-4xl md:text-7xl font-black mb-6 tracking-tight">ועידת 2026 מגורים</h1>
          <p className="text-lg md:text-2xl text-blue-100 font-light mb-12">
            האירוע המרכזי של ענף המגורים והנדל"ן בישראל. הצטרפו למובילי השוק, יזמים ומשקיעים.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 md:gap-8 text-base md:text-lg font-bold">
            <div className="flex items-center gap-2">
              <Calendar className="text-amber-500" />
              <span>ינואר 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="text-amber-500" />
              <span>תל אביב, ישראל</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="text-amber-500" />
              <span>500+ משתתפים</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Album Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-600 px-4 py-2 rounded-full text-xs font-black tracking-widest uppercase mb-4">
              <Camera className="w-4 h-4" />
              אלבום תמונות דיגיטלי
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-900 mb-6">זיכרונות מהועידה</h2>
            <p className="text-slate-600 font-bold text-lg max-w-2xl mx-auto">
              העלו תמונות מהועידה, הוסיפו כיתובים וצרו אלבום דיגיטלי אישי שניתן לייצא ולשתף.
            </p>
          </div>

          <DigitalFlipAlbum />
        </div>
      </section>

      {/* Sample Image Section */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <h3 className="text-3xl font-black text-slate-900">תיעוד רגעים בזמן אמת</h3>
              <p className="text-slate-600 font-bold text-lg leading-relaxed">
                הועידה היא המקום שבו נרקמים קשרים עסקיים חדשים ונוצרות הזדמנויות. אנחנו מזמינים אתכם לתעד את הרגעים שלכם ולהוסיף אותם לאלבום הקהילתי שלנו.
              </p>
              <div className="flex items-center gap-4 text-blue-600 font-black">
                <ImageIcon className="w-6 h-6" />
                <span>העלאה ללא הגבלה</span>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative group"
            >
              <div className="absolute inset-0 bg-blue-600 rounded-[3rem] rotate-3 group-hover:rotate-1 transition-transform duration-500"></div>
              <img 
                src="https://picsum.photos/seed/conference/1200/800" 
                alt="Conference Sample" 
                className="relative z-10 rounded-[3rem] shadow-2xl transition-transform duration-500 group-hover:-translate-y-2"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Registration Form */}
      <section className="py-24 px-6 max-w-4xl mx-auto">
        <div className="bg-slate-50 rounded-[3rem] p-8 md:p-16 shadow-xl border border-slate-100">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-slate-900 mb-4">הרשמה ופניות</h2>
            <p className="text-slate-600 font-medium">השאירו פרטים ונחזור אליכם עם מידע נוסף על השתתפות, חסויות והזדמנויות עסקיות.</p>
          </div>

          {isSubmitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-emerald-50 border-2 border-emerald-100 p-12 rounded-3xl text-center space-y-4"
            >
              <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
              <h3 className="text-2xl font-black text-emerald-900">תודה על פנייתך!</h3>
              <p className="text-emerald-700 font-bold text-lg">נציג ועידת 2026 יחזור אליך בהקדם.</p>
              <button 
                onClick={() => setIsSubmitted(false)}
                className="text-emerald-600 font-black hover:underline mt-4"
              >
                שלח פנייה נוספת
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 mr-2">שם מלא</label>
                <input type="text" name="name" required className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 transition" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 mr-2">חברה / ארגון</label>
                <input type="text" name="company" required className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 transition" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 mr-2">טלפון</label>
                <input type="tel" name="phone" required className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 transition" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 mr-2">אימייל</label>
                <input type="email" name="email" required className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 transition" />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-black text-slate-700 mr-2">הודעה / בקשה מיוחדת</label>
                <textarea name="message" rows={4} className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 transition resize-none"></textarea>
              </div>
              <div className="md:col-span-2 pt-4">
                <button type="submit" className="w-full bg-blue-900 text-white py-5 rounded-2xl font-black text-xl hover:bg-blue-800 transition shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                  שלח פנייה לועידה
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Footer Info */}
      <footer className="bg-slate-900 text-white py-12 px-6 text-center">
        <p className="text-slate-400 font-bold mb-4">WORKROCKS CONFERENCES © 2026</p>
        <div className="flex justify-center gap-6 text-sm font-black">
          <Link to="/" className="hover:text-blue-400 transition">דף הבית</Link>
          <a href="#" className="hover:text-blue-400 transition">תקנון</a>
          <a href="#" className="hover:text-blue-400 transition">פרטיות</a>
        </div>
      </footer>
    </div>
  );
}
