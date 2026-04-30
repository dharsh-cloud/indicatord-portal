import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getStudentSubmissions } from '../services/submissionService';
import { getStudentGrants } from '../services/grantService';
import { getDepartmentAnalytics } from '../services/analyticsService';
import { getSettings } from '../services/adminService';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  TrendingUp,
  Award,
  Plus,
  ArrowUpRight,
  Trophy,
  RefreshCw,
  AlertCircle,
  Loader2,
  Coins,
  Search
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [grants, setGrants] = useState([]);
  const [deptAnalytics, setDeptAnalytics] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [subData, grantsData, analyticsData, settingsData] = await Promise.all([
        getStudentSubmissions(),
        getStudentGrants(),
        getDepartmentAnalytics(),
        getSettings()
      ]);
      setSubmissions(subData);
      setGrants(grantsData);
      setDeptAnalytics(analyticsData);
      setSettings(settingsData);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError('Could not load your data. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const stats = [
    { name: 'My Points', value: `${deptAnalytics?.personalScore || 0} pts`, icon: Award, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
    { name: 'Department Score', value: `${deptAnalytics?.totalScore || 0} pts`, icon: Trophy, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { name: 'Total Submissions', value: submissions.length, icon: FileText, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { name: 'Approved', value: submissions.filter(s => s.status === 'Approved').length, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  ];

  const filteredSubmissions = submissions.filter(sub => 
    sub.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredGrants = grants.filter(grant => 
    grant.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    grant.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && submissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
        <p className="text-slate-500 font-medium animate-pulse">Synchronizing your innovation data...</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-7xl mx-auto"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">Welcome back, {user?.name}</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Track your innovation journey and academic submissions.</p>
        </div>
        <div className="flex items-center gap-3">
          {settings?.maintenanceMode && (
            <div className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border border-amber-200 dark:border-amber-900/50">
              <AlertCircle size={14} /> Maintenance Mode Active
            </div>
          )}
          {settings?.submissionDeadline && (
            <div className="hidden lg:flex flex-col items-end mr-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Submission Deadline</p>
              <p className={`text-sm font-bold ${new Date() > new Date(settings.submissionDeadline) ? 'text-red-500' : 'text-indigo-600 dark:text-indigo-400'}`}>
                {new Date(settings.submissionDeadline).toLocaleString()}
              </p>
            </div>
          )}
          <button 
            onClick={fetchData}
            disabled={loading}
            className="p-3 rounded-2xl border border-slate-200 dark:border-white/5 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all disabled:opacity-50"
            title="Refresh Data"
          >
            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
          <Link 
            to="/student/submit-paper"
            className={`btn-primary flex items-center gap-2 ${settings?.maintenanceMode ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
            onClick={(e) => settings?.maintenanceMode && e.preventDefault()}
          >
            <Plus size={20} /> New Submission
          </Link>
        </div>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 p-4 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400 font-bold"
        >
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchData} className="ml-auto text-xs underline">Try Again</button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div 
            key={stat.name}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all"
          >
            <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center mb-4`}>
              <stat.icon className={stat.color} size={24} />
            </div>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-widest">{stat.name}</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-3xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-100 dark:border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Recent Submissions</h3>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
                <input 
                  type="text" 
                  placeholder="Search submissions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-10 pr-4 text-xs focus:border-indigo-500 outline-none transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                    <th className="px-6 py-4">Title</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Score</th>
                    <th className="px-6 py-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {filteredSubmissions.slice(0, 5).map((sub) => (
                    <tr key={sub._id || sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                      <td className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300">{sub.title}</td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm font-medium">{sub.type}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          sub.status === 'Approved' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30' :
                          sub.status === 'Rejected' ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30' :
                          'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30'
                        }`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-extrabold text-slate-900 dark:text-white text-right">{sub.score || '-'}</td>
                      <td className="px-6 py-4 text-slate-400 dark:text-slate-500 text-xs font-medium text-right">{new Date(sub.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {filteredSubmissions.length === 0 && !loading && (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                        {searchTerm ? 'No matching submissions found.' : 'No submissions found. Start your innovation journey today!'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-3xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Coins className="text-amber-500" size={20} /> Recent Grants
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                    <th className="px-6 py-4">Grant Title</th>
                    <th className="px-6 py-4">Assigned By</th>
                    <th className="px-6 py-4 text-right">Amount</th>
                    <th className="px-6 py-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {filteredGrants.slice(0, 5).map((grant) => (
                    <tr key={grant._id || grant.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                      <td className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300">{grant.title}</td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm font-medium">{grant.facultyName}</td>
                      <td className="px-6 py-4 font-extrabold text-amber-600 dark:text-amber-400 text-right">+{grant.amount} pts</td>
                      <td className="px-6 py-4 text-slate-400 dark:text-slate-500 text-xs font-medium text-right">{new Date(grant.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {filteredGrants.length === 0 && !loading && (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                        {searchTerm ? 'No matching grants found.' : 'No grants assigned yet.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200 dark:shadow-none relative overflow-hidden group"
          >
            <div className="absolute -right-8 -bottom-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
              <Award size={160} />
            </div>
            <h3 className="text-xl font-bold mb-2">Innovation Rank</h3>
            <p className="text-indigo-100 text-sm mb-8 opacity-80 leading-relaxed">You are in the top 15% of your department.</p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold">#12</p>
                <p className="text-[10px] uppercase tracking-widest font-bold opacity-60">Global Rank</p>
              </div>
            </div>
          </motion.div>

          <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-3xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              <Link to="/student/submit-paper" className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-white/5 rounded-2xl hover:border-indigo-600 dark:hover:border-indigo-400 transition-all text-center group">
                <FileText className="mx-auto mb-2 text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" size={24} />
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Research</span>
              </Link>
              <Link to="/student/upload-project" className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-white/5 rounded-2xl hover:border-indigo-600 dark:hover:border-indigo-400 transition-all text-center group">
                <Award className="mx-auto mb-2 text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" size={24} />
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Project</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
