import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getStudentSubmissions } from '../services/submissionService';
import { getStudentGrants } from '../services/grantService';
import { User, Mail, Building, Shield, Award, Calendar, FileText, Download, Edit3, ArrowUpRight, Coins } from 'lucide-react';
import { motion } from 'motion/react';

export default function Profile() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [grants, setGrants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [submissionsData, grantsData] = await Promise.all([
          getStudentSubmissions(),
          getStudentGrants()
        ]);
        setSubmissions(submissionsData);
        setGrants(grantsData);
      } catch (err) {
        console.error('Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const approvedSubmissions = submissions.filter(s => s.status === 'Approved');
  const submissionScore = approvedSubmissions.reduce((acc, s) => acc + (s.score || 0), 0);
  const grantScore = grants.reduce((acc, g) => acc + (g.amount || 0), 0);
  const totalScore = submissionScore + grantScore;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-10 py-8"
    >
      <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-[40px] overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none transition-all">
        <div className="h-48 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 relative">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.8),transparent)]"></div>
        </div>
        <div className="px-10 pb-10">
          <div className="relative flex justify-between items-end -mt-16 mb-8">
            <div className="w-32 h-32 rounded-[32px] bg-white dark:bg-slate-800 border-8 border-white dark:border-slate-800 flex items-center justify-center text-5xl font-black text-indigo-600 dark:text-indigo-400 shadow-2xl shadow-indigo-200/50 dark:shadow-none transition-all">
              {user?.name.charAt(0)}
            </div>
            <button className="px-8 py-3 bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white rounded-2xl transition-all text-sm font-bold flex items-center gap-2 shadow-lg shadow-slate-200 dark:shadow-none">
              <Edit3 size={16} /> Edit Profile
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="md:col-span-2 space-y-6">
              <div>
                <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-3">{user?.name}</h1>
                <div className="flex flex-wrap gap-6 text-slate-500 dark:text-slate-400 font-medium">
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 px-4 py-2 rounded-xl border border-slate-100 dark:border-white/5 transition-all"><Mail size={16} className="text-indigo-500" /> {user?.email}</div>
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 px-4 py-2 rounded-xl border border-slate-100 dark:border-white/5 transition-all"><Building size={16} className="text-indigo-500" /> {user?.department}</div>
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 px-4 py-2 rounded-xl border border-slate-100 dark:border-white/5 transition-all"><Shield size={16} className="text-indigo-500" /> {user?.role}</div>
                </div>
              </div>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/30 p-8 rounded-[32px] text-center relative overflow-hidden group transition-all">
              <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-500 dark:text-white">
                <Award size={120} />
              </div>
              <p className="text-indigo-400 dark:text-indigo-300 text-[10px] uppercase tracking-widest font-black mb-2">Innovation Score</p>
              <p className="text-5xl font-black text-indigo-600 dark:text-indigo-400 tracking-tighter">{totalScore}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3 tracking-tight">
              <Award className="text-indigo-600 dark:text-indigo-400" size={28} /> Innovation Portfolio
            </h3>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{approvedSubmissions.length} Approved</span>
          </div>
          
          <div className="space-y-6">
            {approvedSubmissions.map((sub, idx) => (
              <motion.div 
                key={sub.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-8 rounded-[32px] flex justify-between items-center group hover:border-indigo-600 dark:hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-100 dark:hover:shadow-none transition-all duration-300"
              >
                <div className="flex gap-6">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 dark:text-slate-500 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/30 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-all duration-300">
                    <FileText size={32} />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-slate-800 dark:text-white mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{sub.title}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium flex items-center gap-2">
                      <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-[10px] uppercase font-bold tracking-wider">{sub.type}</span>
                      <span>•</span>
                      <span>{new Date(sub.createdAt).toLocaleDateString()}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-right">
                    <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 tracking-tighter">+{sub.score}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">Points</p>
                  </div>
                  <a 
                    href={sub.fileURL} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="w-12 h-12 bg-slate-900 dark:bg-indigo-600 rounded-xl text-white flex items-center justify-center hover:bg-indigo-600 dark:hover:bg-indigo-700 transition-all shadow-lg shadow-slate-200 dark:shadow-none"
                  >
                    <Download size={20} />
                  </a>
                </div>
              </motion.div>
            ))}

            {grants.map((grant, idx) => (
              <motion.div 
                key={grant.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: (approvedSubmissions.length + idx) * 0.1 }}
                className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-8 rounded-[32px] flex justify-between items-center group border-l-4 border-l-amber-500 hover:border-amber-600 dark:hover:border-amber-500/50 hover:shadow-xl hover:shadow-amber-100 dark:hover:shadow-none transition-all duration-300"
              >
                <div className="flex gap-6">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 dark:text-slate-500 group-hover:bg-amber-50 dark:group-hover:bg-amber-900/30 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-all duration-300">
                    <Coins size={32} />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-slate-800 dark:text-white mb-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">{grant.title}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium flex items-center gap-2">
                      <span className="bg-amber-100 dark:bg-amber-800 px-2 py-0.5 rounded-md text-[10px] uppercase font-bold tracking-wider">GRANT</span>
                      <span>•</span>
                      <span>{new Date(grant.createdAt).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>Faculty: {grant.facultyName}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-right">
                    <p className="text-2xl font-black text-amber-600 dark:text-amber-400 tracking-tighter">+{grant.amount}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">Points</p>
                  </div>
                </div>
              </motion.div>
            ))}

            {approvedSubmissions.length === 0 && grants.length === 0 && !loading && (
              <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/30 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[40px] text-slate-400 dark:text-slate-600 font-bold">
                No approved innovations in your portfolio yet.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3 tracking-tight">
            <Calendar className="text-indigo-600 dark:text-indigo-400" size={28} /> Activity Timeline
          </h3>
          <div className="relative pl-8 space-y-10 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:bg-slate-100 dark:before:bg-slate-800 before:rounded-full">
            {submissions.slice(0, 5).map((sub, idx) => (
              <motion.div 
                key={sub.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="relative"
              >
                <div className={`absolute -left-[36px] top-1 w-5 h-5 rounded-full border-4 border-white dark:border-slate-900 shadow-sm ${
                  sub.status === 'Approved' ? 'bg-emerald-500' :
                  sub.status === 'Rejected' ? 'bg-red-500' : 'bg-amber-500'
                }`}></div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest mb-2">
                  {new Date(sub.createdAt).toLocaleDateString()}
                </p>
                <h4 className="text-sm font-black text-slate-800 dark:text-slate-200 mb-1 leading-tight">{sub.title}</h4>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-black uppercase tracking-wider ${
                    sub.status === 'Approved' ? 'text-emerald-600 dark:text-emerald-400' :
                    sub.status === 'Rejected' ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
                  }`}>
                    {sub.status}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
