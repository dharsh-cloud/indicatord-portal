import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getDepartmentSubmissions, reviewSubmission } from '../services/submissionService';
import { getDepartmentAnalytics } from '../services/analyticsService';
import { getAllUsers, getAllGrants, createGrant, deleteGrant, getSettings } from '../services/adminService';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Eye,
  MessageSquare,
  Search,
  Filter,
  ExternalLink,
  X,
  PieChart,
  TrendingUp,
  Users,
  Award,
  Plus,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Toast from '../components/Toast';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'Overview';
  const [activeTab, setActiveTab] = useState(initialTab);
  
  const [submissions, setSubmissions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [grants, setGrants] = useState([]);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSub, setSelectedSub] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [toast, setToast] = useState(null);
  const [newGrant, setNewGrant] = useState({ title: '', amount: '', studentId: '', description: '' });
  const [searchTerm, setSearchTerm] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && tab !== activeTab) {
      setActiveTab(tab);
      setSearchTerm('');
    }
  }, [searchParams]);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      console.log('[FacultyDashboard] Fetching data for department:', user?.department);
      
      // Use Promise.allSettled to ensure that even if one call fails, others can still succeed
      const results = await Promise.allSettled([
        getDepartmentSubmissions(),
        getDepartmentAnalytics(),
        getAllUsers(),
        getAllGrants(),
        getSettings()
      ]);

      if (results[0].status === 'fulfilled') {
        setSubmissions(results[0].value);
      } else {
        console.error('Failed to fetch submissions:', results[0].reason);
      }

      if (results[1].status === 'fulfilled') {
        setAnalytics(results[1].value);
      } else {
        console.error('Failed to fetch analytics:', results[1].reason);
      }

      if (results[2].status === 'fulfilled' && Array.isArray(results[2].value)) {
        setUsers(results[2].value.filter(u => u.role === 'STUDENT'));
      } else {
        console.error('Failed to fetch users or invalid data:', results[2].reason);
      }

      if (results[3].status === 'fulfilled' && Array.isArray(results[3].value)) {
        setGrants(results[3].value);
      } else {
        console.error('Failed to fetch grants or invalid data:', results[3].reason);
      }

      if (results[4].status === 'fulfilled') {
        setSettings(results[4].value);
      } else {
        console.error('Failed to fetch settings:', results[4].reason);
      }

    } catch (err) {
      console.error('Critical error in fetchData:', err);
      showToast('Error loading dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignGrant = async (e) => {
    e.preventDefault();
    if (!newGrant.title || !newGrant.amount || !newGrant.studentId) {
      showToast('Please fill all required fields', 'error');
      return;
    }

    try {
      await createGrant({
        ...newGrant,
        amount: Number(newGrant.amount)
      });
      showToast('Grant assigned successfully');
      setNewGrant({ title: '', amount: '', studentId: '', description: '' });
      fetchData();
    } catch (err) {
      console.error('Grant assignment error:', err);
      showToast(err.response?.data?.message || 'Failed to assign grant', 'error');
    }
  };

  const handleDeleteGrant = async (id) => {
    if (!window.confirm('Are you sure you want to delete this grant?')) return;
    try {
      await deleteGrant(id);
      showToast('Grant deleted successfully');
      fetchData();
    } catch (err) {
      showToast('Failed to delete grant', 'error');
    }
  };

  const handleReview = async (status) => {
    try {
      await reviewSubmission(selectedSub._id || selectedSub.id, { status, feedback });
      setSelectedSub(null);
      setFeedback('');
      showToast('Submission reviewed successfully');
      fetchData();
    } catch (err) {
      showToast('Review failed', 'error');
    }
  };

  const stats = [
    { name: 'Pending Review', value: submissions.filter(s => s.status === 'Pending').length, icon: Clock, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { name: 'Approved Total', value: submissions.filter(s => s.status === 'Approved').length, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { name: 'Total Submissions', value: submissions.length, icon: FileText, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
  ];

  const renderOverview = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <motion.div 
            key={stat.name}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center`}>
                <stat.icon className={stat.color} size={24} />
              </div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Live</span>
            </div>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-widest">{stat.name}</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-[32px] overflow-hidden shadow-sm transition-all">
        <div className="p-8 border-b border-slate-100 dark:border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Recent Pending Submissions</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                <th className="px-8 py-4">Student</th>
                <th className="px-8 py-4">Dept</th>
                <th className="px-8 py-4">Title</th>
                <th className="px-8 py-4">Type</th>
                <th className="px-8 py-4">Date</th>
                <th className="px-8 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {submissions.filter(s => s.status === 'Pending').length > 0 ? (
                submissions.filter(s => s.status === 'Pending').slice(0, 5).map((sub) => (
                  <tr key={sub._id || sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs border border-indigo-100 dark:border-indigo-900/30">
                          {sub.studentName?.charAt(0) || 'S'}
                        </div>
                        <span className="text-slate-700 dark:text-slate-300 font-bold">{sub.studentName || 'Student'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-tighter bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-lg">
                        {sub.studentDept || 'N/A'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-slate-600 dark:text-slate-400 font-medium">{sub.title}</td>
                    <td className="px-8 py-5">
                      <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-bold rounded-full uppercase tracking-wider border border-slate-200 dark:border-slate-700">
                        {sub.type}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-slate-400 dark:text-slate-500 text-sm font-medium">{new Date(sub.createdAt).toLocaleDateString()}</td>
                    <td className="px-8 py-5 text-right">
                      <button 
                        onClick={() => setSelectedSub(sub)}
                        className="p-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 dark:hover:bg-indigo-500 hover:text-white rounded-xl transition-all shadow-sm"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-8 py-12 text-center text-slate-400 dark:text-slate-500 font-medium italic">
                    No pending submissions found for your department.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const filteredSubmissions = submissions.filter(sub => 
    sub.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.studentDept?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredGrants = grants.filter(grant => 
    grant.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    grant.studentName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderSubmissions = () => (
    <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-[32px] overflow-hidden shadow-sm transition-all">
      <div className="p-8 border-b border-slate-100 dark:border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">All Submissions</h3>
        <div className="flex gap-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Search submissions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-10 pr-4 text-sm focus:border-indigo-500 outline-none transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-widest font-bold">
              <th className="px-8 py-4">Student</th>
              <th className="px-8 py-4">Dept</th>
              <th className="px-8 py-4">Title</th>
              <th className="px-8 py-4">Status</th>
              <th className="px-8 py-4">Date</th>
              <th className="px-8 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
            {filteredSubmissions.length > 0 ? (
              filteredSubmissions.map((sub) => (
                <tr key={sub._id || sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs border border-indigo-100 dark:border-indigo-900/30">
                        {sub.studentName?.charAt(0) || 'S'}
                      </div>
                      <span className="text-slate-700 dark:text-slate-300 font-bold">{sub.studentName || 'Student'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-tighter bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-lg">
                      {sub.studentDept || 'N/A'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-slate-600 dark:text-slate-400 font-medium">{sub.title}</td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      sub.status === 'Approved' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30' :
                      sub.status === 'Rejected' ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/30' :
                      'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/30'
                    }`}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-slate-400 dark:text-slate-500 text-sm font-medium">{new Date(sub.createdAt).toLocaleDateString()}</td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => setSelectedSub(sub)}
                      className="p-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 dark:hover:bg-indigo-500 hover:text-white rounded-xl transition-all shadow-sm"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-8 py-12 text-center text-slate-400 dark:text-slate-500 font-medium italic">
                  No submissions found for your department.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-6 rounded-3xl shadow-sm">
          <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
            <Users size={20} />
          </div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Students</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{analytics?.totalStudents || 0}</h3>
        </div>
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-6 rounded-3xl shadow-sm">
          <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
            <TrendingUp size={20} />
          </div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Department Score</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{analytics?.totalScore || 0}</h3>
        </div>
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-6 rounded-3xl shadow-sm">
          <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
            <Award size={20} />
          </div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Approved</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{analytics?.totalApproved || 0}</h3>
        </div>
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-6 rounded-3xl shadow-sm">
          <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
            <FileText size={20} />
          </div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Total Submissions</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{analytics?.totalSubmissions || 0}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-8 rounded-[32px] shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Department Performance</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500 font-medium">Approval Rate</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                  {analytics?.totalSubmissions > 0 ? Math.round((analytics.totalApproved / analytics.totalSubmissions) * 100) : 0}%
                </span>
              </div>
              <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full" 
                  style={{ width: `${analytics?.totalSubmissions > 0 ? (analytics.totalApproved / analytics.totalSubmissions) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderGrants = () => (
    <div className="space-y-8">
      <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-8 rounded-[32px] shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Grants Management</h3>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
          <input 
            type="text" 
            placeholder="Search grants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-10 pr-4 text-sm focus:border-indigo-500 outline-none transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-8 rounded-[32px] shadow-sm">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Assign New Grant</h3>
        <form onSubmit={handleAssignGrant} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Grant Title</label>
            <input 
              type="text" 
              value={newGrant.title}
              onChange={(e) => setNewGrant({...newGrant, title: e.target.value})}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white"
              placeholder="e.g. Research Grant"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Amount (pts)</label>
            <input 
              type="number" 
              value={newGrant.amount}
              onChange={(e) => setNewGrant({...newGrant, amount: e.target.value})}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white"
              placeholder="0.00"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select Student</label>
            <select 
              value={newGrant.studentId}
              onChange={(e) => setNewGrant({...newGrant, studentId: e.target.value})}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white"
            >
              <option value="">Select Student</option>
              {users.length > 0 ? users.map(u => (
                <option key={u._id || u.id} value={u._id || u.id}>{u.name} ({u.department || 'No Dept'})</option>
              )) : (
                <option disabled>No students found in your department</option>
              )}
            </select>
          </div>
          <button 
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none"
          >
            <Plus size={18} /> Assign Grant
          </button>
        </form>
      </div>

      <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-[32px] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                <th className="px-8 py-4">Grant Title</th>
                <th className="px-8 py-4">Student</th>
                <th className="px-8 py-4">Amount</th>
                <th className="px-8 py-4">Date</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filteredGrants.length > 0 ? (
                filteredGrants.map((grant) => (
                  <tr key={grant._id || grant.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-8 py-5 text-slate-700 dark:text-slate-300 font-bold">{grant.title}</td>
                    <td className="px-8 py-5 text-slate-600 dark:text-slate-400 font-medium">
                      {grant.studentName}
                      {grant.studentId?.department && (
                        <span className="ml-2 text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                          ({grant.studentId.department})
                        </span>
                      )}
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-indigo-600 dark:text-indigo-400 font-black">{grant.amount} pts</span>
                    </td>
                    <td className="px-8 py-5 text-slate-400 dark:text-slate-500 text-sm">{new Date(grant.createdAt).toLocaleDateString()}</td>
                    <td className="px-8 py-5 text-right">
                      <button 
                        onClick={() => handleDeleteGrant(grant._id || grant.id)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-8 py-12 text-center text-slate-400 dark:text-slate-500 italic">No grants assigned yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-7xl mx-auto"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
            {activeTab === 'Overview' ? 'Faculty Dashboard' : 
             activeTab === 'Submissions' ? 'Manage Submissions' : 
             activeTab === 'Grants' ? 'Manage Grants' : 'Department Analytics'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Innovation management for <span className="text-indigo-600 dark:text-indigo-400 font-bold">{user?.department}</span>.
          </p>
        </div>
        <div className="flex gap-3">
          {settings?.maintenanceMode && (
            <div className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border border-amber-200 dark:border-amber-900/50">
              <Clock size={14} /> Maintenance Mode Active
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
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-200 px-5 py-2.5 rounded-2xl text-sm font-bold hover:bg-slate-50 dark:hover:bg-white/5 transition-all flex items-center gap-2 shadow-sm"
          >
            <Clock size={16} /> Refresh Data
          </button>
        </div>
      </div>

      {/* Department Warning */}
      {!user?.department && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/30 p-4 rounded-2xl flex items-center gap-3 text-amber-700 dark:text-amber-400 text-sm">
          <Clock size={18} />
          <span>Your account is not assigned to a department. You may not see all relevant data. Please contact an administrator.</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 bg-slate-100 dark:bg-slate-800/50 p-1 rounded-2xl w-fit">
        {['Overview', 'Submissions', 'Grants', 'Analytics'].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setSearchParams({ tab });
              setSearchTerm('');
            }}
            className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab 
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {activeTab === 'Overview' && renderOverview()}
          {activeTab === 'Submissions' && renderSubmissions()}
          {activeTab === 'Grants' && renderGrants()}
          {activeTab === 'Analytics' && renderAnalytics()}
        </>
      )}

      {/* Review Modal */}
      <AnimatePresence>
        {selectedSub && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSub(null)}
              className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden relative z-10"
            >
              <div className="p-10 border-b border-slate-100 dark:border-white/5 flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-1">{selectedSub.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 font-medium transition-colors">Submitted by {selectedSub.studentName} • {selectedSub.type}</p>
                </div>
                <button onClick={() => setSelectedSub(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 dark:text-slate-500 transition-all">
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-10 space-y-8 overflow-y-auto max-h-[60vh]">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Description</h4>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-100 dark:border-white/5 font-medium transition-colors">
                    {selectedSub.description}
                  </p>
                </div>

                <div className="flex items-center justify-between p-5 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/30 rounded-3xl">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-100 dark:border-indigo-900/30">
                      <FileText size={20} />
                    </div>
                    <span className="text-slate-700 dark:text-slate-300 font-bold">Submission Document</span>
                  </div>
                  <a 
                    href={selectedSub.fileURL} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-bold text-sm bg-white dark:bg-slate-800 px-4 py-2 rounded-xl shadow-sm border border-indigo-100 dark:border-indigo-900/30 transition-all"
                  >
                    View File <ExternalLink size={16} />
                  </a>
                </div>

                {selectedSub.status === 'Pending' && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Feedback</label>
                    <textarea 
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-3xl py-4 px-5 focus:border-indigo-500 outline-none h-32 resize-none font-medium text-slate-700 dark:text-white transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
                      placeholder="Provide constructive feedback to the student..."
                    />
                  </div>
                )}

                {selectedSub.status !== 'Pending' && selectedSub.feedback && (
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Previous Feedback</h4>
                    <p className="text-slate-600 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-white/5">
                      "{selectedSub.feedback}"
                    </p>
                  </div>
                )}
              </div>

              {selectedSub.status === 'Pending' && (
                <div className="p-10 bg-slate-50 dark:bg-slate-800/30 flex gap-4">
                  <button 
                    onClick={() => handleReview('Rejected')}
                    className="flex-1 py-4 rounded-2xl border border-red-200 dark:border-red-900/30 bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 font-bold hover:bg-red-50 dark:hover:bg-red-900/20 transition-all shadow-sm"
                  >
                    Reject
                  </button>
                  <button 
                    onClick={() => handleReview('Approved')}
                    className="flex-1 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-all shadow-lg shadow-indigo-200 dark:shadow-none"
                  >
                    Approve & Award Points
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </motion.div>
  );
}
