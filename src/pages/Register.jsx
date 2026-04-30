import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { UserPlus, Mail, Lock, User, Building, ArrowLeft, Loader2, Sparkles, ChevronDown, GraduationCap, Users } from 'lucide-react';
import { getDepartments } from '../services/analyticsService';
import { motion } from 'motion/react';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'STUDENT',
    department: '',
  });
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const data = await getDepartments();
        if (data && data.length > 0) {
          setDepartments(data);
        } else {
          // Fallback if API returns empty (shouldn't happen with backend seeding)
          const fallbacks = [
            { _id: '1', name: 'COMPUTER SCIENCE' },
            { _id: '2', name: 'INFORMATION TECHNOLOGY' },
            { _id: '3', name: 'MECHANICAL' },
            { _id: '4', name: 'ELECTRICAL' },
            { _id: '5', name: 'CIVIL' },
            { _id: '6', name: 'BIOTECHNOLOGY' }
          ];
          setDepartments(fallbacks);
        }
      } catch (err) {
        console.error('Failed to fetch departments, using fallbacks');
        const fallbacks = [
          { _id: '1', name: 'COMPUTER SCIENCE' },
          { _id: '2', name: 'INFORMATION TECHNOLOGY' },
          { _id: '3', name: 'MECHANICAL' },
          { _id: '4', name: 'ELECTRICAL' },
          { _id: '5', name: 'CIVIL' },
          { _id: '6', name: 'BIOTECHNOLOGY' }
        ];
        setDepartments(fallbacks);
      }
    };
    fetchDepts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await register(formData);
      if (user.role === 'ADMIN') navigate('/admin/dashboard');
      else if (user.role === 'FACULTY') navigate('/faculty/dashboard');
      else navigate('/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { id: 'STUDENT', label: 'Student', icon: GraduationCap, desc: 'Submit and track your innovations' },
    { id: 'FACULTY', label: 'Faculty', icon: Users, desc: 'Review and mentor student projects' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] flex items-center justify-center p-6 font-sans relative overflow-hidden transition-colors duration-500">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full -z-10">
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            rotate: [0, 360, 0],
            x: [0, 100, 0],
            y: [0, -100, 0]
          }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute -top-48 -left-48 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px]"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, -360, 0],
            x: [0, -80, 0],
            y: [0, 80, 0]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-48 -right-48 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px]"
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl relative z-10"
      >
        <Link to="/" className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-8 transition-all hover:-translate-x-1 font-bold text-sm group">
          <ArrowLeft size={16} className="group-hover:text-indigo-600 dark:group-hover:text-indigo-400" /> Back to home
        </Link>
        
        <div className="glass-card p-8 md:p-12 rounded-[40px] border-slate-200 dark:border-white/5">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 border border-indigo-500/30 rounded-3xl flex items-center justify-center mb-8 mx-auto shadow-2xl shadow-indigo-500/20 rotate-12 hover:rotate-0 transition-transform duration-500">
            <UserPlus className="text-white" size={40} />
          </div>
          
          <h2 className="text-4xl font-black text-center mb-2 text-slate-900 dark:text-white tracking-tight">Create Account</h2>
          <p className="text-slate-500 dark:text-slate-400 text-center mb-10 font-medium">Join the Innovation Ecosystem</p>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 px-4 py-3 rounded-2xl text-sm mb-8 font-bold text-center"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] ml-1">Choose Your Role</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, role: role.id })}
                    className={`p-6 rounded-3xl border-2 transition-all text-left flex flex-col gap-3 group ${
                      formData.role === role.id 
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 shadow-lg shadow-indigo-500/10' 
                        : 'border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-white/5 hover:border-indigo-200 dark:hover:border-indigo-500/30'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                      formData.role === role.id 
                        ? 'bg-indigo-600 text-white' 
                        : 'bg-white dark:bg-slate-800 text-slate-400 group-hover:text-indigo-600'
                    }`}>
                      <role.icon size={24} />
                    </div>
                    <div>
                      <h4 className={`font-black text-lg ${formData.role === role.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'}`}>
                        {role.label}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                        {role.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] ml-1">Full Name</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors" size={20} />
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 pl-12 pr-4 focus:border-indigo-500/50 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
                    placeholder="John Doe"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] ml-1">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors" size={20} />
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 pl-12 pr-4 focus:border-indigo-500/50 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
                    placeholder="john@institution.edu"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] ml-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors" size={20} />
                  <input 
                    type="password" 
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 pl-12 pr-4 focus:border-indigo-500/50 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] ml-1">Department</label>
                <div className="relative group">
                  <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors pointer-events-none" size={20} />
                  <select 
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 pl-12 pr-10 focus:border-indigo-500/50 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all font-bold text-slate-900 dark:text-white appearance-none cursor-pointer"
                    required
                  >
                    <option value="" disabled className="bg-white dark:bg-slate-800">Select Department</option>
                    {departments.map((dept, idx) => (
                      <option key={dept._id || dept.id || `dept-${idx}`} value={dept.name} className="bg-white dark:bg-slate-800">{dept.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black py-5 rounded-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-2xl shadow-indigo-900/40 mt-8 group"
            >
              {loading ? <Loader2 className="animate-spin" size={24} /> : (
                <>
                  <Sparkles size={20} className="group-hover:rotate-12 transition-transform" />
                  Create Account
                </>
              )}
            </button>

            <div className="text-center mt-10">
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium transition-colors">
                Already have an account? <Link to="/login-choice" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-black underline underline-offset-4">Sign in</Link>
              </p>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
