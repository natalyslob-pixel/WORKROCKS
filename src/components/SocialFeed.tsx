import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, ExternalLink, Youtube, Facebook, Instagram, Linkedin, Link as LinkIcon } from 'lucide-react';

const ADMIN_EMAIL = 'nataly.slob@gmail.com';

interface SocialPost {
  id: string;
  platform: string;
  url: string;
  title: string;
  description?: string;
  createdAt: any;
}

const SocialFeed: React.FC = () => {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    const q = query(collection(db, 'social_posts'), orderBy('createdAt', 'desc'));
    const unsubscribePosts = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as SocialPost[];
      setPosts(postsData);
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      unsubscribePosts();
    };
  }, []);

  const isAdmin = user?.email === ADMIN_EMAIL;

  const handleDelete = async (id: string) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק פוסט זה?')) return;
    try {
      await deleteDoc(doc(db, 'social_posts', id));
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('שגיאה במחיקת הפוסט');
    }
  };

  const getYoutubeEmbedUrl = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : null;
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'YouTube': return <Youtube className="text-red-600" />;
      case 'Facebook': return <Facebook className="text-blue-600" />;
      case 'Instagram': return <Instagram className="text-pink-600" />;
      case 'LinkedIn': return <Linkedin className="text-blue-700" />;
      default: return <LinkIcon className="text-gray-600" />;
    }
  };

  if (loading) return (
    <div className="flex justify-center py-12">
      <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (posts.length === 0) return null;

  return (
    <section className="py-20 bg-white" id="social-feed">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">מהרשתות שלנו</h2>
          <div className="w-20 h-1 bg-black mx-auto"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {posts.map((post) => (
              <motion.div
                key={post.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group relative bg-gray-50 rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500"
              >
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="absolute top-4 left-4 z-10 p-2 bg-white/90 text-red-600 rounded-full shadow-md hover:bg-red-600 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={18} />
                  </button>
                )}

                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    {getPlatformIcon(post.platform)}
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{post.platform}</span>
                  </div>

                  {post.platform === 'YouTube' && getYoutubeEmbedUrl(post.url) ? (
                    <div className="aspect-video rounded-2xl overflow-hidden mb-4 bg-black">
                      <iframe
                        width="100%"
                        height="100%"
                        src={getYoutubeEmbedUrl(post.url)!}
                        title={post.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    </div>
                  ) : (
                    <div className="aspect-video rounded-2xl bg-gray-200 flex items-center justify-center mb-4 overflow-hidden">
                       <div className="text-gray-400 flex flex-col items-center">
                         <ExternalLink size={32} className="mb-2" />
                         <span className="text-sm font-medium">צפה בפוסט המקורי</span>
                       </div>
                    </div>
                  )}

                  <h3 className="text-xl font-bold mb-2 line-clamp-1">{post.title}</h3>
                  {post.description && (
                    <p className="text-gray-600 text-sm mb-6 line-clamp-2 leading-relaxed">
                      {post.description}
                    </p>
                  )}

                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold hover:gap-3 transition-all group/link"
                  >
                    למעבר לפוסט
                    <ExternalLink size={14} className="group-hover/link:text-black" />
                  </a>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default SocialFeed;
