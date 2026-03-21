import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginWithGoogle } from '../firebase';
import { motion } from 'motion/react';

export default function Login() {
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user, loading } = useAuth();
 
  useEffect(() => {
    if (user) {
      if (user.role === 'admin' || user.role === 'agent') {
        navigate('/crm');
      } else if (user.role === 'client_user' || user.role === 'client_admin') {
        navigate('/portal');
      } else {
        navigate('/members');
      }
    }
  }, [user, navigate]);

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (error) {
      setError('שגיאה בהתחברות עם גוגל');
    }
  };
 
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-enterprise-blue flex items-center justify-center px-6 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-enterprise-gold blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400 blur-[120px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full bg-white/95 backdrop-blur-xl p-12 rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border border-white/20 relative z-10"
      >
        <div className="text-center mb-12">
          <p className="text-enterprise-gold font-black uppercase tracking-[0.3em] text-[10px] mb-4">Secure Access</p>
          <h2 className="text-4xl font-black text-enterprise-blue uppercase tracking-tighter" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Enterprise <span className="text-enterprise-gold">Portal</span>
          </h2>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 text-red-600 p-5 rounded-2xl mb-8 text-center font-bold text-sm border border-red-100"
          >
            {error}
          </motion.div>
        )}
        
        <div className="space-y-8">
          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-4 bg-white border border-slate-200 text-enterprise-blue py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 hover:border-enterprise-gold transition-all duration-300 shadow-sm group"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6 group-hover:scale-110 transition-transform" />
            Sign in with Google
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-black">
              <span className="px-4 bg-white text-slate-400">Secure Authentication</span>
            </div>
          </div>

          <div className="text-center space-y-4">
            <p className="text-slate-500 text-xs leading-relaxed font-medium">
              Access your personalized dashboard and exclusive enterprise features.
            </p>
            <div className="flex items-center justify-center gap-2 text-[10px] font-black text-enterprise-blue/40 uppercase tracking-widest">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
              System Status: Operational
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
