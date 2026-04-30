import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getInstitutionalAnalytics, getDepartments } from '../services/analyticsService';
import { 
  getAllUsers, 
  deleteUser, 
  getAllSubmissions, 
  getAllGrants, 
  createDepartment,
  deleteGrant,
  createGrant,
  deleteSubmission,
  getSettings,
  updateSettings
} from '../services/adminService';
import { reviewSubmission } from '../services/submissionService';
import { changePassword, enable2FA, disable2FA } from '../services/authService';
import { useAuth } from '../hooks/useAuth';
import { 
  Users, 
  Building, 
  FileText, 
  Award, 
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  MoreHorizontal,
  Download,
  Briefcase,
  Search,
  Layout,
  Trash2,
  Plus,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  X,
  ExternalLink
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import Toast from '../components/Toast';

export default function AdminDashboard() {
  const { user: authUser, verify2FA } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const activeTab = searchParams.get('tab') || 'Overview';
  const setActiveTab = (tab) => {
    setSearchParams({ tab });
    setSearchTerm('');
  };
  const [users, setUsers] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [grants, setGrants] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [newDeptName, setNewDeptName] = useState('');
  const [newGrant, setNewGrant] = useState({ title: '', amount: '', studentId: '', description: '' });
  const [selectedSub, setSelectedSub] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [settings, setSettings] = useState({ 
    maintenanceMode: false, 
    emailNotifications: true,
    pointValues: {
      researchPaper: 10,
      patent: 20,
      project: 5,
      certificate: 8
    }
  });
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [twoFactorData, setTwoFactorData] = useState({ secret: '', qrCode: '', token: '' });
  const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });
  const [toast, setToast] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'Overview') {
        const data = await getInstitutionalAnalytics();
        setStats(data);
      } else if (activeTab === 'Users') {
        const data = await getAllUsers();
        setUsers(data);
      } else if (activeTab === 'Submissions') {
        const data = await getAllSubmissions();
        setSubmissions(data);
      } else if (activeTab === 'Grants') {
        const data = await getAllGrants();
        setGrants(data);
        // Also fetch users to populate student dropdown
        const userData = await getAllUsers();
        setUsers(userData);
      } else if (activeTab === 'Departments') {
        const data = await getDepartments();
        setDepartments(data);
      } else if (activeTab === 'Settings') {
        const data = await getSettings();
        setSettings(data);
      }
    } catch (err) {
      console.error(`Failed to fetch ${activeTab} data`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await deleteUser(id);
      setUsers(users.filter(u => u._id !== id));
      showToast('User deleted successfully');
      // Refresh stats in background
      const statsData = await getInstitutionalAnalytics();
      setStats(statsData);
    } catch (err) {
      showToast('Failed to delete user', 'error');
    }
  };

  const handleDeleteGrant = async (id) => {
    try {
      await deleteGrant(id);
      setGrants(grants.filter(g => g._id !== id));
      
      // Refresh stats and departments to reflect deleted grant
      const [statsData, deptsData] = await Promise.all([
        getInstitutionalAnalytics(),
        getDepartments()
      ]);
      setStats(statsData);
      setDepartments(deptsData);
      
      showToast('Grant deleted successfully');
    } catch (err) {
      showToast('Failed to delete grant', 'error');
    }
  };

  const handleDeleteSubmission = async (id) => {
    try {
      await deleteSubmission(id);
      setSubmissions(submissions.filter(s => s._id !== id));
      showToast('Submission deleted successfully');
      // Refresh stats in background
      const statsData = await getInstitutionalAnalytics();
      setStats(statsData);
    } catch (err) {
      showToast('Failed to delete submission', 'error');
    }
  };

  const handleReview = () => {
    // Admin can no longer review. This function is disabled.
    showToast('Only faculty members can review submissions.', 'error');
  };

  const handleCreateGrant = async (e) => {
    e.preventDefault();
    try {
      await createGrant(newGrant);
      setNewGrant({ title: '', amount: '', studentId: '', description: '' });
      const data = await getAllGrants();
      setGrants(data);
      
      // Refresh stats and departments to reflect new grant
      const [statsData, deptsData] = await Promise.all([
        getInstitutionalAnalytics(),
        getDepartments()
      ]);
      setStats(statsData);
      setDepartments(deptsData);
      
      showToast('Grant created successfully');
    } catch (err) {
      showToast('Failed to create grant', 'error');
    }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    try {
      await createDepartment(newDeptName);
      setNewDeptName('');
      const data = await getDepartments();
      setDepartments(data);
      showToast('Department created successfully');
    } catch (err) {
      showToast('Failed to create department', 'error');
    }
  };

  const handleToggleSetting = async (key) => {
    const previousValue = settings[key];
    const newSettings = { ...settings, [key]: !previousValue };
    
    // Optimistic update
    setSettings(newSettings);
    
    try {
      const updated = await updateSettings(newSettings);
      setSettings(updated);
      showToast(`${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} updated successfully`);
    } catch (err) {
      // Revert on failure
      setSettings({ ...settings, [key]: previousValue });
      showToast(`Failed to update ${key}`, 'error');
    }
  };

  const handleDeadlineChange = async (value) => {
    try {
      const newSettings = { ...settings, submissionDeadline: value || null };
      const updated = await updateSettings(newSettings);
      setSettings(updated);
      showToast('Deadline updated successfully');
    } catch (err) {
      showToast('Failed to update deadline', 'error');
    }
  };

  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const handlePointValueChange = async (key, value) => {
    const val = parseInt(value);
    if (isNaN(val)) return;

    const previousPoints = { ...settings.pointValues };
    const newPoints = { ...settings.pointValues, [key]: val };
    const newSettings = { ...settings, pointValues: newPoints };
    
    // Optimistic update
    setSettings(newSettings);

    try {
      const updated = await updateSettings(newSettings);
      setSettings(updated);
    } catch (err) {
      // Revert on failure
      setSettings({ ...settings, pointValues: previousPoints });
      showToast('Failed to update point values', 'error');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.new !== passwordData.confirm) {
      showToast('Passwords do not match', 'error');
      return;
    }
    try {
      await changePassword({ 
        currentPassword: passwordData.current, 
        newPassword: passwordData.new 
      });
      showToast('Password changed successfully');
      setShowPasswordModal(false);
      setPasswordData({ current: '', new: '', confirm: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to change password', 'error');
    }
  };

  const handleEnable2FA = async () => {
    try {
      const data = await enable2FA();
      setTwoFactorData({ ...twoFactorData, secret: data.secret, qrCode: data.qrCode });
      setShow2FAModal(true);
    } catch (err) {
      showToast('Failed to initiate 2FA setup', 'error');
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    try {
      await verify2FA(twoFactorData.token, authUser.id);
      showToast('2FA enabled successfully');
      setShow2FAModal(false);
      setTwoFactorData({ secret: '', qrCode: '', token: '' });
    } catch (err) {
      showToast('Invalid token. Please try again.', 'error');
    }
  };

  const handleDisable2FA = async () => {
    try {
      await disable2FA();
      showToast('2FA disabled successfully');
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      showToast('Failed to disable 2FA', 'error');
    }
  };

  if (loading && !stats && !users.length && !submissions.length && !grants.length && !departments.length) {
    return <div className="flex items-center justify-center h-full text-slate-500 font-medium">Loading...</div>;
  }

  const mainStats = [
    { name: 'Total Projects', value: stats?.totalProjects || '0', trend: '+13%', up: true, color: 'text-blue-600', bg: 'from-blue-500/10 to-indigo-500/5' },
    { name: 'Publications', value: stats?.totalPapers || '0', trend: '+79%', up: true, color: 'text-indigo-600', bg: 'from-indigo-500/10 to-purple-500/5' },
    { name: 'Patents Filed', value: stats?.totalPatents || '0', trend: '+51%', up: true, color: 'text-purple-600', bg: 'from-purple-500/10 to-pink-500/5' },
    { name: 'Grant Funding', value: `$${(stats?.totalGrants || 0).toLocaleString()}`, trend: '+400%', up: true, color: 'text-emerald-600', bg: 'from-emerald-500/10 to-teal-500/5' },
  ];

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#06b6d4', '#3b82f6'];

  const pieData = stats?.departmentDistribution?.some(d => d.count > 0)
    ? stats.departmentDistribution
        .filter(d => d.count > 0)
        .map((d, index) => ({
          name: d.name,
          value: d.count,
          color: COLORS[index % COLORS.length]
        }))
    : [
        { name: 'No Data', value: 1, color: '#e2e8f0' }
      ];

  const lineData = stats?.grantHistory || [
    { date: '2023', amount: 500000 },
    { date: '2024', amount: 1000000 },
    { date: '2025', amount: 2000000 },
    { date: '2026', amount: 5000000 },
  ];

  const tabs = ['Overview', 'Users', 'Submissions', 'Grants', 'Departments', 'Settings'];

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSubmissions = submissions.filter(s => 
    s.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.studentDept || s.department)?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredGrants = grants.filter(g => 
    g.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.studentDepartment?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredDepartments = departments.filter(d => 
    d.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-7xl mx-auto p-4 md:p-8 bg-white dark:bg-slate-900 min-h-screen rounded-[40px] shadow-2xl border border-slate-100 dark:border-white/5 transition-colors"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-xl font-medium text-slate-800 dark:text-white">Innovation Excellence Dashboard</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-1">Admin Control Center</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchData}
            className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center gap-2"
          >
            <Zap size={14} /> Refresh Data
          </button>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="flex flex-wrap gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === tab 
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab !== 'Overview' && activeTab !== 'Settings' && (
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder={`Search ${activeTab.toLowerCase()}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-10 pr-4 text-xs focus:border-indigo-500 outline-none transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
            />
          </div>
        )}
      </div>

      {activeTab === 'Overview' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {mainStats.map((stat, idx) => (
              <motion.div 
                key={stat.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className={`bg-gradient-to-br ${stat.bg} dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all group`}
              >
                <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-8">{stat.name}</p>
                <div className="flex flex-col gap-1">
                  <h3 className={`text-4xl font-black ${stat.color} dark:text-white tracking-tighter`}>
                    {stat.value}
                  </h3>
                  <p className="text-[11px] font-bold text-emerald-500 flex items-center gap-1">
                    <ArrowUpRight size={12} /> {stat.trend} <span className="text-slate-400 dark:text-slate-500 font-medium">vs last year</span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            {/* Pie Chart */}
            <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 p-8 rounded-xl shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-8">Department Distribution</h3>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '8px', 
                        border: '1px solid #e2e8f0',
                        backgroundColor: '#fff',
                        color: '#000'
                      }}
                    />
                    <Legend 
                      verticalAlign="middle" 
                      align="right" 
                      layout="vertical"
                      iconType="square"
                      formatter={(value) => <span className="text-xs font-bold text-slate-600 dark:text-slate-400 ml-2">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Line Chart */}
            <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 p-8 rounded-xl shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-8">Grants Chart</h3>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <LineChart data={lineData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-700" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                      tickFormatter={(value) => value.toLocaleString()}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '8px', 
                        border: '1px solid #e2e8f0',
                        backgroundColor: '#fff',
                        color: '#000'
                      }}
                      formatter={(value) => [`$${value.toLocaleString()}`, 'Amount']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="#6366f1" 
                      strokeWidth={2} 
                      dot={{ r: 4, fill: '#fff', strokeWidth: 2, stroke: '#6366f1' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Department Rankings */}
          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 p-8 rounded-xl shadow-sm mt-8">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-8">Department Rankings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {stats?.departmentRankings?.length > 0 ? (
                stats.departmentRankings.map((dept, index) => (
                  <div key={dept._id} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5 group hover:border-indigo-500/30 transition-all">
                    <div className="flex items-center gap-4">
                      <span className="w-10 h-10 rounded-xl bg-indigo-600/10 text-indigo-600 flex items-center justify-center font-black text-lg">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-bold text-slate-800 dark:text-white">{dept.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Innovation Leader</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-black text-slate-900 dark:text-white">{dept.totalScore}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Points</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <p className="text-slate-500 dark:text-slate-400 font-medium">No department data available yet.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === 'Users' && (
        <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-bottom border-slate-200 dark:border-white/5">
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Name</th>
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Email</th>
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Role</th>
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Department</th>
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user._id} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors">
                  <td className="p-4 font-bold text-slate-800 dark:text-white">{user.name}</td>
                  <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{user.email}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      user.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' :
                      user.role === 'FACULTY' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
                      'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-slate-500 dark:text-slate-400 font-medium">{user.department}</td>
                  <td className="p-4 text-right">
                    {user.role !== 'ADMIN' && (
                      <button 
                        onClick={() => handleDeleteUser(user._id)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'Submissions' && (
        <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-bottom border-slate-200 dark:border-white/5">
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Title</th>
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Student</th>
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Department</th>
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Type</th>
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Status</th>
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Score</th>
                <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubmissions.map((sub) => (
                <tr key={sub._id} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors">
                  <td className="p-4 font-bold text-slate-800 dark:text-white">{sub.title}</td>
                  <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{sub.studentName}</td>
                  <td className="p-4 text-sm text-slate-500 dark:text-slate-400 font-medium">{sub.studentDept || sub.department}</td>
                  <td className="p-4 text-sm text-slate-500 dark:text-slate-400 font-bold">{sub.type}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 w-fit ${
                      sub.status === 'Approved' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
                      sub.status === 'Rejected' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                      'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
                    }`}>
                      {sub.status === 'Approved' ? <CheckCircle size={10} /> : 
                       sub.status === 'Rejected' ? <XCircle size={10} /> : 
                       <Clock size={10} />}
                      {sub.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm font-black text-indigo-600 dark:text-indigo-400">{sub.score || 0} pts</td>
                  <td className="p-4 text-right flex justify-end gap-2">
                    <button 
                      onClick={() => setSelectedSub(sub)}
                      className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-all"
                    >
                      <Eye size={18} />
                    </button>
                    <button 
                      onClick={() => handleDeleteSubmission(sub._id)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'Grants' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 p-8 rounded-2xl shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Assign New Grant</h3>
            <form onSubmit={handleCreateGrant} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <input 
                type="text" 
                value={newGrant.title}
                onChange={(e) => setNewGrant({...newGrant, title: e.target.value})}
                placeholder="Grant Title"
                className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 transition-all font-medium text-slate-900 dark:text-white text-sm"
                required
              />
              <input 
                type="number" 
                value={newGrant.amount}
                onChange={(e) => setNewGrant({...newGrant, amount: e.target.value})}
                placeholder="Amount ($)"
                className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 transition-all font-medium text-slate-900 dark:text-white text-sm"
                required
              />
              <select 
                value={newGrant.studentId}
                onChange={(e) => setNewGrant({...newGrant, studentId: e.target.value})}
                className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 transition-all font-medium text-slate-900 dark:text-white text-sm"
                required
              >
                <option value="">Select Student</option>
                {users.filter(u => u.role === 'STUDENT').map(student => (
                  <option key={student._id} value={student._id}>{student.name} ({student.department})</option>
                ))}
              </select>
              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2"
              >
                <Plus size={18} /> Assign Grant
              </button>
            </form>
          </div>

          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 border-bottom border-slate-200 dark:border-white/5">
                  <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Grant Title</th>
                  <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Student</th>
                  <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Department</th>
                  <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Faculty/Admin</th>
                  <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Amount</th>
                  <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredGrants.map((grant) => (
                  <tr key={grant._id} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors">
                    <td className="p-4 font-bold text-slate-800 dark:text-white">{grant.title}</td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{grant.studentName}</td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{grant.studentDepartment}</td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{grant.facultyName}</td>
                    <td className="p-4 text-sm font-black text-emerald-600 dark:text-emerald-400">${grant.amount.toLocaleString()}</td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleDeleteGrant(grant._id)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'Departments' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 p-8 rounded-2xl shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Add New Department</h3>
            <form onSubmit={handleCreateDept} className="flex gap-4">
              <input 
                type="text" 
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value)}
                placeholder="Department Name (e.g. Robotics)"
                className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 transition-all font-medium text-slate-900 dark:text-white"
                required
              />
              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2"
              >
                <Plus size={18} /> Add Department
              </button>
            </form>
          </div>

          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 border-bottom border-slate-200 dark:border-white/5">
                  <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Department Name</th>
                  <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Total Score</th>
                  <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Projects</th>
                  <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Patents</th>
                  <th className="p-4 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Papers</th>
                </tr>
              </thead>
              <tbody>
                {filteredDepartments.map((dept) => (
                  <tr key={dept._id} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors">
                    <td className="p-4 font-bold text-slate-800 dark:text-white">{dept.name}</td>
                    <td className="p-4 text-sm font-black text-indigo-600 dark:text-indigo-400">{dept.totalScore} pts</td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400 font-medium">{dept.totalProjects || 0}</td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400 font-medium">{dept.totalPatents || 0}</td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400 font-medium">{dept.totalPapers || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'Settings' && (
        <div className="max-w-4xl space-y-8">
          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 p-8 rounded-2xl shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">General Settings</h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-100 dark:border-white/5">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Maintenance Mode</p>
                  <p className="text-xs text-slate-500">Disable all student submissions temporarily</p>
                </div>
                <div 
                  onClick={() => handleToggleSetting('maintenanceMode')}
                  className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${settings.maintenanceMode ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${settings.maintenanceMode ? 'right-1' : 'left-1'}`}></div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-100 dark:border-white/5">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Email Notifications</p>
                  <p className="text-xs text-slate-500">Send alerts for new submissions</p>
                </div>
                <div 
                  onClick={() => handleToggleSetting('emailNotifications')}
                  className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${settings.emailNotifications ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${settings.emailNotifications ? 'right-1' : 'left-1'}`}></div>
                </div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-100 dark:border-white/5">
                <p className="text-sm font-bold text-slate-900 dark:text-white mb-2">Submission Deadline</p>
                <input 
                  type="datetime-local" 
                  value={formatDateForInput(settings.submissionDeadline)}
                  onChange={(e) => handleDeadlineChange(e.target.value)}
                  className="w-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg px-4 py-2 text-sm outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 p-8 rounded-2xl shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Point Values</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {['researchPaper', 'patent', 'project', 'certificate'].map((key) => (
                <div key={key} className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">{key.replace(/([A-Z])/g, ' $1')}</label>
                  <input 
                    type="number" 
                    value={settings.pointValues?.[key] || 0}
                    onChange={(e) => handlePointValueChange(key, e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-bold"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 p-8 rounded-2xl shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Security</h3>
            <div className="space-y-4">
              <button 
                onClick={() => setShowPasswordModal(true)}
                className="w-full text-left px-6 py-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-100 dark:border-white/5 hover:border-indigo-500 transition-all font-bold text-sm text-slate-900 dark:text-white"
              >
                Change Admin Password
              </button>
              {!authUser?.twoFactorEnabled ? (
                <button 
                  onClick={handleEnable2FA}
                  className="w-full text-left px-6 py-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-100 dark:border-white/5 hover:border-indigo-500 transition-all font-bold text-sm text-slate-900 dark:text-white"
                >
                  Setup Two-Factor Authentication
                </button>
              ) : (
                <button 
                  onClick={handleDisable2FA}
                  className="w-full text-left px-6 py-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-100 dark:border-white/5 hover:border-red-500 transition-all font-bold text-sm text-red-600 dark:text-red-400"
                >
                  Disable Two-Factor Authentication
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast(null)} 
          />
        )}
      </AnimatePresence>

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
              
              <div className="p-10 space-y-8">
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

                {/* Faculty Feedback Display */}
                {selectedSub.feedback && (
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Faculty Feedback</h4>
                    <p className="text-slate-600 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-white/5 font-medium">
                      "{selectedSub.feedback}"
                    </p>
                  </div>
                )}
              </div>

              <div className="p-10 bg-slate-50 dark:bg-slate-800/30 flex gap-4">
                <button 
                  onClick={() => setSelectedSub(null)}
                  className="flex-1 py-4 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold transition-all"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2FA Modal */}
      <AnimatePresence>
        {show2FAModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShow2FAModal(false)}
              className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden relative z-10 p-10"
            >
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Setup 2FA</h3>
                  <p className="text-slate-500 dark:text-slate-400 font-medium">Scan the QR code with your authenticator app</p>
                </div>
                <button onClick={() => setShow2FAModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 dark:text-slate-500 transition-all">
                  <X size={24} />
                </button>
              </div>

              <div className="flex flex-col items-center gap-6">
                <div className="bg-white p-4 rounded-2xl shadow-inner border border-slate-100">
                  <img src={twoFactorData.qrCode} alt="2FA QR Code" className="w-48 h-48" />
                </div>
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Secret Key</p>
                  <code className="bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-lg text-indigo-600 dark:text-indigo-400 font-mono text-sm">{twoFactorData.secret}</code>
                </div>

                <form onSubmit={handleVerify2FA} className="w-full space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 ml-1">Verification Token</label>
                    <input 
                      type="text" 
                      value={twoFactorData.token}
                      onChange={(e) => setTwoFactorData({ ...twoFactorData, token: e.target.value })}
                      placeholder="Enter 6-digit code"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-bold text-center tracking-[0.5em]"
                      required
                    />
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-xl transition-all shadow-lg shadow-indigo-900/20"
                  >
                    Verify & Enable
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Password Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPasswordModal(false)}
              className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden relative z-10"
            >
              <div className="p-8 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Change Admin Password</h3>
                <button onClick={() => setShowPasswordModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleChangePassword} className="p-8 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Current Password</label>
                  <input 
                    type="password" 
                    value={passwordData.current}
                    onChange={(e) => setPasswordData({...passwordData, current: e.target.value})}
                    className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">New Password</label>
                  <input 
                    type="password" 
                    value={passwordData.new}
                    onChange={(e) => setPasswordData({...passwordData, new: e.target.value})}
                    className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Confirm New Password</label>
                  <input 
                    type="password" 
                    value={passwordData.confirm}
                    onChange={(e) => setPasswordData({...passwordData, confirm: e.target.value})}
                    className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white"
                    required
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold transition-all shadow-lg shadow-indigo-500/20 mt-4"
                >
                  Update Password
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
