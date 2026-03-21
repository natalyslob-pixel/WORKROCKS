import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getWebsiteById, saveLead } from '../utils/db';
import { motion } from 'motion/react';
import { Menu, X, Phone, Mail, MapPin, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function ClientSite() {
  const { id } = useParams();
  const [site, setSite] = useState<any>(null);
  const [activePage, setActivePage] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const fetchSite = async () => {
      if (id) {
        const siteData = await getWebsiteById(id);
        setSite(siteData);
      }
    };
    fetchSite();
  }, [id]);

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const message = formData.get('message') as string;

    await saveLead({
      name,
      email,
      phone: 'לא צוין',
      topic: `פנייה מאתר לקוח: ${site.companyName}`,
      source: `אתר לקוח: ${site.companyName}`
    });

    const mailtoLink = `mailto:zaks.nataly@gmail.com?subject=פנייה חדשה מאתר ${site.companyName} - ${name}&body=שם: ${name}%0D%0Aמייל: ${email}%0D%0Aהודעה: ${message}`;
    window.open(mailtoLink, '_blank');

    setIsSubmitted(true);
    e.currentTarget.reset();
    setTimeout(() => setIsSubmitted(false), 5000);
  };

  if (!site) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-black text-slate-800">האתר לא נמצא</h2>
          <Link to="/" className="text-blue-600 font-bold hover:underline">חזרה לדף הבית</Link>
        </div>
      </div>
    );
  }

  const currentPage = site.pages.find((p: any) => p.id === activePage) || site.pages[0];

  return (
    <div className="min-h-screen bg-white flex flex-col" dir="rtl">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <h1 className="text-2xl font-black text-blue-900">{site.companyName}</h1>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {site.pages.map((page: any) => (
              <button
                key={page.id}
                onClick={() => setActivePage(page.id)}
                className={`font-bold transition-colors ${
                  activePage === page.id ? 'text-blue-600' : 'text-slate-500 hover:text-blue-900'
                }`}
              >
                {page.title}
              </button>
            ))}
          </div>

          <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 p-6 space-y-4 shadow-xl">
            {site.pages.map((page: any) => (
              <button
                key={page.id}
                onClick={() => {
                  setActivePage(page.id);
                  setIsMenuOpen(false);
                }}
                className="block w-full text-right font-bold text-slate-600 py-2"
              >
                {page.title}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* Content */}
      <main className="flex-1">
        <section className="py-20 px-6 max-w-4xl mx-auto">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight">
              {currentPage.title}
            </h2>
            <div className="prose prose-lg max-w-none text-slate-600 leading-relaxed whitespace-pre-wrap font-medium">
              {currentPage.content}
            </div>

            {activePage === 'contact' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12">
                <div className="bg-slate-50 p-8 rounded-3xl space-y-4">
                  <h3 className="text-xl font-black text-slate-900 mb-4">פרטי התקשרות</h3>
                  <div className="flex items-center gap-3 text-slate-600">
                    <Phone className="w-5 h-5 text-blue-600" />
                    <span className="font-bold">050-0000000</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600">
                    <Mail className="w-5 h-5 text-blue-600" />
                    <span className="font-bold">contact@${site.companyName.replace(/\s/g, '').toLowerCase()}.com</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600">
                    <MapPin className="w-5 h-5 text-blue-600" />
                    <span className="font-bold">ישראל</span>
                  </div>
                </div>
                {isSubmitted ? (
                  <div className="bg-emerald-50 p-8 rounded-3xl border-2 border-emerald-100 text-center space-y-4">
                    <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                    <h3 className="text-xl font-black text-emerald-900">ההודעה נשלחה בהצלחה!</h3>
                    <p className="text-emerald-700 font-bold">נחזור אליך בהקדם האפשרי.</p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <input type="text" name="name" required placeholder="שם מלא" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" />
                    <input type="email" name="email" required placeholder="אימייל" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" />
                    <textarea name="message" required placeholder="הודעה" rows={4} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 resize-none"></textarea>
                    <button type="submit" className="w-full bg-blue-900 text-white py-4 rounded-xl font-black text-lg hover:bg-blue-800 transition shadow-lg">שלח הודעה</button>
                  </form>
                )}
              </div>
            )}
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-right">
            <h3 className="text-xl font-black mb-2">{site.companyName}</h3>
            <p className="text-slate-400 text-sm font-bold">כל הזכויות שמורות © {new Date().getFullYear()}</p>
          </div>
          
          <div className="flex flex-col items-center gap-2">
            <p className="text-[10px] font-black tracking-[0.2em] text-slate-500 uppercase">BUILT BY WORKROCKS</p>
            <Link to="/" className="text-xs font-black text-amber-500 hover:text-amber-400 transition">WORKROCKS CRM</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
