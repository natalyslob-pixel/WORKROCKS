import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

interface Post {
  id: string;
  author: string;
  title: string;
  content: string;
  replies: { author: string; content: string }[];
}

export default function Forum() {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<{ username: string, role: string } | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [replyContent, setReplyContent] = useState<{ [postId: string]: string }>({});

  useEffect(() => {
    const auth = localStorage.getItem('workrocks_auth');
    if (!auth) {
      navigate('/login');
      return;
    }
    const parsedUser = JSON.parse(auth);
    if (parsedUser.role !== 'all' && parsedUser.role !== categorySlug) {
      navigate('/members');
      return;
    }
    setUser(parsedUser);

    const savedPosts = localStorage.getItem(`workrocks_forum_${categorySlug}`);
    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    }
  }, [categorySlug, navigate]);

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent || !user) return;

    const newPost: Post = {
      id: Date.now().toString(),
      author: user.username,
      title: newTitle,
      content: newContent,
      replies: []
    };

    const updatedPosts = [newPost, ...posts];
    setPosts(updatedPosts);
    localStorage.setItem(`workrocks_forum_${categorySlug}`, JSON.stringify(updatedPosts));
    setNewTitle('');
    setNewContent('');
  };

  const handleReply = (postId: string) => {
    if (!replyContent[postId] || !user) return;

    const updatedPosts = posts.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          replies: [...p.replies, { author: user.username, content: replyContent[postId] }]
        };
      }
      return p;
    });

    setPosts(updatedPosts);
    localStorage.setItem(`workrocks_forum_${categorySlug}`, JSON.stringify(updatedPosts));
    setReplyContent({ ...replyContent, [postId]: '' });
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-20 px-6">
      <div className="max-w-4xl mx-auto">
        <Link to="/members" className="text-blue-600 font-bold mb-8 inline-block hover:underline">&larr; Back to Members Area</Link>
        <h1 className="text-4xl font-black text-blue-900 mb-12 uppercase">{categorySlug} Forum</h1>

        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 mb-12">
          <h2 className="text-2xl font-bold mb-6">Ask a Question</h2>
          <form onSubmit={handlePost} className="space-y-4">
            <input 
              type="text" 
              placeholder="Question Title" 
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" 
              required 
            />
            <textarea 
              placeholder="Describe your question in detail..." 
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              rows={4}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 resize-none" 
              required 
            />
            <button type="submit" className="bg-blue-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-800 transition">
              Post Question
            </button>
          </form>
        </div>

        <div className="space-y-8">
          {posts.map(post => (
            <div key={post.id} className="bg-white p-8 rounded-3xl shadow-md border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-2xl font-bold text-gray-900">{post.title}</h3>
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">{post.author}</span>
              </div>
              <p className="text-gray-700 mb-8 whitespace-pre-wrap">{post.content}</p>
              
              <div className="bg-gray-50 p-6 rounded-2xl space-y-4">
                <h4 className="font-bold text-gray-900 mb-4">Expert Replies ({post.replies.length})</h4>
                {post.replies.map((reply, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-gray-100">
                    <div className="text-xs font-bold text-blue-600 mb-2">{reply.author}</div>
                    <p className="text-gray-700 text-sm">{reply.content}</p>
                  </div>
                ))}
                
                <div className="flex gap-4 mt-6">
                  <input 
                    type="text" 
                    placeholder="Write a reply..." 
                    value={replyContent[post.id] || ''}
                    onChange={(e) => setReplyContent({ ...replyContent, [post.id]: e.target.value })}
                    className="flex-1 p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 text-sm" 
                  />
                  <button 
                    onClick={() => handleReply(post.id)}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition text-sm"
                  >
                    Reply
                  </button>
                </div>
              </div>
            </div>
          ))}
          {posts.length === 0 && (
            <div className="text-center text-gray-500 py-12">No questions yet. Be the first to ask!</div>
          )}
        </div>
      </div>
    </div>
  );
}
