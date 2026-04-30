import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Bell, User, LogOut, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { getNotifications } from '../services/notificationService';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const notifications = await getNotifications();
        setUnreadCount(notifications.filter(n => !n.isRead).length);
      } catch (err) {
        console.error('Failed to fetch unread count');
      }
    };
    if (user) {
      fetchUnreadCount();
      // Refresh every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="h-16 border-b border-slate-200 dark:border-white/5 bg-white/80 dark:bg-[#020617]/80 backdrop-blur-md flex items-center justify-between px-6 z-10 transition-colors duration-500">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
          {user?.role.charAt(0) + user?.role.slice(1).toLowerCase()} <span className="text-indigo-600 dark:text-indigo-400">Portal</span>
        </h2>
      </div>

      <div className="flex items-center gap-6">
        <button 
          onClick={toggleTheme}
          className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        
        <Link to="/notifications" className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors relative">
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"></span>
          )}
        </Link>
        
        <div className="flex items-center gap-3 pl-6 border-l border-slate-200 dark:border-white/10">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-900 dark:text-white leading-none mb-1">{user?.name}</p>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-none">{user?.department}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-900/40">
            {user?.name.charAt(0)}
          </div>
          <button 
            onClick={handleLogout}
            className="text-slate-500 hover:text-red-400 transition-colors ml-2"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
}
