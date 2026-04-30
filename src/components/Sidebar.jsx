import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getInstitutionalAnalytics, getDepartmentAnalytics } from '../services/analyticsService';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  FileText, 
  Award, 
  Lightbulb, 
  Users, 
  Settings, 
  PieChart,
  FileUp,
  History,
  Trophy,
  Bell
} from 'lucide-react';

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();
  const [score, setScore] = useState(0);

  useEffect(() => {
    const fetchScore = async () => {
      try {
        if (user?.role === 'ADMIN') {
          const data = await getInstitutionalAnalytics();
          setScore(data.totalScore || 0);
        } else if (user?.role === 'FACULTY') {
          const data = await getDepartmentAnalytics();
          setScore(data.totalScore || 0);
        } else if (user?.role === 'STUDENT') {
          // For students, we could show their personal score if we had one, 
          // but for now let's show department score or a placeholder
          const data = await getDepartmentAnalytics();
          setScore(data.totalScore || 0);
        }
      } catch (err) {
        console.error('Failed to fetch score for sidebar');
      }
    };
    if (user) fetchScore();
  }, [user]);

  const studentLinks = [
    { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { name: 'Submit Paper', path: '/student/submit-paper', icon: FileText },
    { name: 'Upload Project', path: '/student/upload-project', icon: Lightbulb },
    { name: 'Upload Patent', path: '/student/upload-patent', icon: Award },
    { name: 'Upload Certificate', path: '/student/upload-certificate', icon: Trophy },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Portfolio', path: '/profile', icon: History },
  ];

  const facultyLinks = [
    { name: 'Dashboard', path: '/faculty/dashboard?tab=Overview', icon: LayoutDashboard },
    { name: 'Submissions', path: '/faculty/dashboard?tab=Submissions', icon: FileUp },
    { name: 'Grants', path: '/faculty/dashboard?tab=Grants', icon: Award },
    { name: 'Analytics', path: '/faculty/dashboard?tab=Analytics', icon: PieChart },
    { name: 'Notifications', path: '/notifications', icon: Bell },
  ];

  const adminLinks = [
    { name: 'Dashboard', path: '/admin/dashboard?tab=Overview', icon: LayoutDashboard },
    { name: 'Manage Users', path: '/admin/dashboard?tab=Users', icon: Users },
    { name: 'Departments', path: '/admin/dashboard?tab=Departments', icon: PieChart },
    { name: 'Settings', path: '/admin/dashboard?tab=Settings', icon: Settings },
    { name: 'Notifications', path: '/notifications', icon: Bell },
  ];

  const links = user?.role === 'ADMIN' ? adminLinks : 
                user?.role === 'FACULTY' ? facultyLinks : studentLinks;

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-white/5 bg-white dark:bg-[#020617] flex flex-col transition-colors duration-500">
      <div className="p-6">
        <h1 className="text-xl font-black tracking-tighter text-slate-900 dark:text-white">
          Innovation<span className="text-indigo-600 dark:text-indigo-500">Portal</span>
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-1.5 mt-4">
        {links.map((link) => {
          const isActive = (location.pathname + location.search === link.path) || 
                          (location.pathname === link.path.split('?')[0] && !location.search && link.path.includes('tab=Overview'));
          
          return (
            <NavLink
              key={link.name + link.path}
              to={link.path}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
                ${isActive 
                  ? 'bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 font-bold shadow-[inset_0_0_20px_rgba(99,102,241,0.05)] border border-indigo-500/20' 
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent'}
              `}
            >
              <link.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-sm">{link.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-6 border-t border-slate-200 dark:border-white/5">
        <div className="bg-slate-50 dark:bg-slate-900/40 rounded-2xl p-4 border border-slate-200 dark:border-white/5">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black mb-2">
            {user?.role === 'ADMIN' ? 'Institutional Score' : 'Department Score'}
          </p>
          <div className="flex items-end gap-1.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white">{score}</span>
            <span className="text-xs text-slate-500 font-bold mb-1">pts</span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((score / 5000) * 100, 100)}%` }}
              className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"
            ></motion.div>
          </div>
        </div>
      </div>
    </aside>
  );
}
