import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const FORUMS = [
  { id: 'tech', name: 'Technology, High-Tech & Digital' },
  { id: 'realestate', name: 'Real Estate, Construction & Infrastructure' },
  { id: 'finance', name: 'Finance, Economics & Accounting' },
  { id: 'health', name: 'Medicine & Healthcare' },
  { id: 'law', name: 'Law & Government' }
];

export default function Members() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ username: string, role: string } | null>(null);

  useEffect(() => {
    const auth = localStorage.getItem('workrocks_auth');
    if (!auth) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(auth));
  }, [navigate]);

  if (!user) return null;

  const allowedForums = FORUMS.filter(f => user.role === 'all' || user.role === f.id);

  return (
    <div className="min-h-screen bg-gray-50 py-20 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-black text-blue-900">Members Area</h1>
          <button 
            onClick={() => { localStorage.removeItem('workrocks_auth'); navigate('/login'); }}
            className="px-6 py-2 bg-red-100 text-red-700 rounded-full font-bold hover:bg-red-200 transition"
          >
            Logout
          </button>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 mb-12">
          <h2 className="text-2xl font-bold mb-4">Welcome, {user.username}</h2>
          <p className="text-gray-600">You have access to the following professional forums based on your retainer level.</p>
        </div>

        <h3 className="text-2xl font-black text-blue-900 mb-6">Your Forums</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {allowedForums.map(forum => (
            <Link 
              key={forum.id} 
              to={`/members/forum/${forum.id}`}
              className="bg-white p-8 rounded-2xl shadow-md border-t-4 border-blue-600 hover:-translate-y-1 transition-all group"
            >
              <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition">{forum.name}</h4>
              <p className="text-gray-500 text-sm">Enter Forum &rarr;</p>
            </Link>
          ))}
          {allowedForums.length === 0 && (
            <div className="col-span-2 bg-yellow-50 text-yellow-800 p-6 rounded-xl">
              You do not have access to any forums. Please upgrade your retainer.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
