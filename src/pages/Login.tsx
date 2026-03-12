import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== 'Workrocks2026!') {
      setError('Invalid password');
      return;
    }

    let role = '';
    if (username === 'demo-tech') role = 'tech';
    else if (username === 'demo-realestate') role = 'realestate';
    else if (username === 'demo-all') role = 'all';
    else {
      setError('Invalid username');
      return;
    }

    localStorage.setItem('workrocks_auth', JSON.stringify({ username, role }));
    navigate('/members');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-2xl border border-gray-100">
        <h2 className="text-3xl font-black mb-8 text-blue-900 text-center">Login to Members Area</h2>
        {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">{error}</div>}
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-600 mb-2">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" 
              required 
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-600 mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" 
              required 
            />
          </div>
          <button type="submit" className="w-full bg-blue-900 text-white py-4 rounded-xl font-black text-lg hover:bg-blue-800 transition-all shadow-lg">
            LOGIN
          </button>
        </form>
        <div className="mt-8 text-sm text-gray-500 text-center">
          <p>Demo accounts: demo-tech, demo-realestate, demo-all</p>
          <p>Password: Workrocks2026!</p>
        </div>
      </div>
    </div>
  );
}
