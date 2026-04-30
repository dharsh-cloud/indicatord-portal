import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { GraduationCap, Lock, Mail, ArrowLeft, Loader2, Key } from 'lucide-react';
import { motion } from 'motion/react';

export default function StudentLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorToken, setTwoFactorToken] = useState('');
  const [show2FA, setShow2FA] = useState(false);
  const [userId, setUserId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, verify2FA } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (show2FA) {
        const user = await verify2FA(twoFactorToken, userId);
        if (user.role === 'STUDENT') {
          navigate('/student/dashboard');
        } else {
          setError('Unauthorized access. Student only.');
        }
        return;
      }

      const response = await login(email, password);
      if (response.twoFactorRequired) {
        setShow2FA(true);
        setUserId(response.id);
        setLoading(false);
        return;
      }

      if (response.role === 'STUDENT') {
        navigate('/student/dashboard');
      } else {
        setError('Unauthorized access. Student only.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] flex items-center justify-center p-6 font-sans relative overflow-hidden transition-colors duration-500">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full -z-10">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            x: [0, 60, 0],
            y: [0, -40, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-24 -left-24 w-96 h-96 bg-violet-500/10 rounded-full blur-[100px]"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, -90, 0],
            x: [0, -60, 0],
            y: [0, 40, 0]
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-24 -right-24 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px]"
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <Link to="/login-choice" className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-8 transition-all hover:-translate-x-1 font-bold text-sm group">
          <ArrowLeft size={16} className="group-hover:text-violet-600 dark:group-hover:text-violet-400" /> Back to portal selection
        </Link>
        
        <div className="glass-card p-10 rounded-[40px]">
          <div className="w-20 h-20 bg-violet-600 border border-violet-500/30 rounded-3xl flex items-center justify-center mb-8 mx-auto shadow-2xl shadow-violet-500/20 rotate-12 hover:rotate-0 transition-transform duration-500">
            <GraduationCap className="text-white" size={40} />
          </div>
          
          <h2 className="text-3xl font-black text-center mb-2 text-slate-900 dark:text-white tracking-tight">Student Login</h2>
          <p className="text-slate-500 dark:text-slate-400 text-center mb-10 font-medium">Innovation Portal Access</p>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 px-4 py-3 rounded-2xl text-sm mb-8 font-bold text-center"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!show2FA ? (
              <>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 ml-1">Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-violet-600 dark:group-focus-within:text-violet-400 transition-colors" size={20} />
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 pl-12 pr-4 focus:border-violet-500/50 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
                      placeholder="student@institution.edu"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 ml-1">Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-violet-600 dark:group-focus-within:text-violet-400 transition-colors" size={20} />
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 pl-12 pr-4 focus:border-violet-500/50 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 ml-1">2FA Token</label>
                <div className="relative group">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-violet-600 dark:group-focus-within:text-violet-400 transition-colors" size={20} />
                  <input 
                    type="text" 
                    value={twoFactorToken}
                    onChange={(e) => setTwoFactorToken(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 pl-12 pr-4 focus:border-violet-500/50 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
                    placeholder="Enter 6-digit code"
                    required
                    autoFocus
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-2 ml-1">Open your authenticator app to get the code.</p>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-500 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-900/20 mt-4"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : show2FA ? 'Verify & Sign In' : 'Sign In'}
            </button>

            {show2FA && (
              <button 
                type="button"
                onClick={() => setShow2FA(false)}
                className="w-full text-slate-500 text-xs font-bold hover:text-slate-800 transition-colors mt-2"
              >
                Back to Login
              </button>
            )}

            <div className="text-center mt-8">
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium transition-colors">
                Don't have an account? <Link to="/register" className="text-violet-600 dark:text-violet-400 hover:text-violet-500 dark:hover:text-violet-300 font-bold underline underline-offset-4">Register here</Link>
              </p>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
