import React, { useState, useEffect } from 'react';
import { auth, db, loginWithGoogle } from '../firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Link as LinkIcon, Youtube, Facebook, Instagram, Linkedin, Send, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_EMAIL = 'nataly.slob@gmail.com';

export default function AdminSocialAdder() {
  const { user: localUser } = useAuth();
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [platform, setPlatform] = useState('YouTube');
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setFbUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Show button only if local user is admin
  const isLocalAdmin = localUser?.role === 'admin';
  const isFbAdmin = fbUser?.email === ADMIN_EMAIL;

  if (!isLocalAdmin) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !title) return;

    if (!isFbAdmin) {
      alert('עליך להתחבר עם חשבון Google של המנהל כדי לפרסם');
      try {
        await loginWithGoogle();
      } catch (err) {
        console.error(err);
      }
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'social_posts'), {
        platform,
        url,
        title,
        description,
        createdAt: serverTimestamp(),
        authorUid: fbUser.uid,
      });
      setIsOpen(false);
      setUrl('');
      setTitle('');
      setDescription('');
    } catch (error) {
      console.error('Error adding post:', error);
      alert('שגיאה בהוספת הפוסט. וודא שאתה מחובר עם המייל הנכון.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (err) {
      console.error(err);
      alert('התחברות נכשלה');
    }
  };

  return (
    <>
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 left-8 w-16 h-16 bg-black text-white rounded-full shadow-2xl flex items-center justify-center text-2xl font-bold z-50 border-2 border-white/20"
        title="ניהול תוכן"
      >
        W
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h2 className="text-xl font-bold text-gray-900">ניהול תוכן מהרשתות</h2>
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              {!isFbAdmin ? (
                <div className="p-8 text-center">
                  <p className="text-gray-600 mb-6">כדי לנהל את התוכן, עליך להתחבר עם חשבון Google המורשה.</p>
                  <button
                    onClick={handleGoogleLogin}
                    className="flex items-center justify-center gap-3 w-full py-4 bg-white border-2 border-gray-200 rounded-xl font-bold hover:bg-gray-50 transition-all"
                  >
                    <LogIn size={20} />
                    התחבר עם Google
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">פלטפורמה</label>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {[
                        { name: 'YouTube', icon: Youtube, color: 'text-red-600' },
                        { name: 'Facebook', icon: Facebook, color: 'text-blue-600' },
                        { name: 'Instagram', icon: Instagram, color: 'text-pink-600' },
                        { name: 'LinkedIn', icon: Linkedin, color: 'text-blue-700' },
                        { name: 'General', icon: LinkIcon, color: 'text-gray-600' },
                      ].map((p) => (
                        <button
                          key={p.name}
                          type="button"
                          onClick={() => setPlatform(p.name)}
                          className={`flex flex-col items-center p-2 rounded-xl border-2 transition-all ${
                            platform === p.name ? 'border-black bg-black/5' : 'border-gray-100 hover:border-gray-300'
                          }`}
                        >
                          <p.icon size={20} className={p.color} />
                          <span className="text-[10px] mt-1 font-medium">{p.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">קישור (URL)</label>
                    <input
                      type="url"
                      required
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">כותרת</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="כותרת הפוסט..."
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">תיאור קצר</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="תיאור קצר..."
                      rows={3}
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none transition-all resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-black text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-900 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'שומר...' : (
                      <>
                        <Send size={18} />
                        פרסם לאתר
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
