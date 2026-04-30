import React, { useState, useEffect } from 'react';
import { getNotifications, markAsRead } from '../services/notificationService';
import { Bell, CheckCircle, Clock, Info, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await getNotifications();
      setNotifications(data);
    } catch (err) {
      setError('Failed to load notifications');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await markAsRead(id);
      setNotifications(notifications.map(n => 
        n._id === id ? { ...n, isRead: true } : n
      ));
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'SUCCESS': return <CheckCircle className="text-emerald-500" size={20} />;
      case 'WARNING': return <AlertCircle className="text-amber-500" size={20} />;
      case 'ERROR': return <AlertCircle className="text-red-500" size={20} />;
      default: return <Info className="text-indigo-500" size={20} />;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
        <p className="text-slate-500 font-medium">Loading your notifications...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Notifications</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Stay updated with your latest activities</p>
        </div>
        <div className="bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 px-4 py-2 rounded-full font-bold text-sm border border-indigo-500/20">
          {notifications.filter(n => !n.isRead).length} Unread
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-2xl flex items-center gap-3 font-bold">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {notifications.length > 0 ? (
            notifications.map((notification, index) => (
              <motion.div
                key={notification._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
                className={`
                  p-6 rounded-[32px] border transition-all duration-300 flex items-start gap-5
                  ${notification.isRead 
                    ? 'bg-white/50 dark:bg-white/5 border-slate-200 dark:border-white/5 opacity-70' 
                    : 'bg-white dark:bg-slate-900 border-indigo-500/20 shadow-xl shadow-indigo-500/5 dark:shadow-none'}
                `}
              >
                <div className={`
                  w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0
                  ${notification.isRead ? 'bg-slate-100 dark:bg-white/5' : 'bg-indigo-500/10'}
                `}>
                  {getIcon(notification.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={`font-bold truncate ${notification.isRead ? 'text-slate-600 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                      {notification.title}
                    </h3>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 whitespace-nowrap ml-4">
                      <Clock size={12} />
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className={`text-sm leading-relaxed ${notification.isRead ? 'text-slate-500 dark:text-slate-500' : 'text-slate-600 dark:text-slate-300'}`}>
                    {notification.message}
                  </p>
                </div>

                {!notification.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(notification._id)}
                    className="p-2 hover:bg-indigo-500/10 rounded-xl text-indigo-600 dark:text-indigo-400 transition-all group"
                    title="Mark as read"
                  >
                    <Bell size={18} className="group-hover:scale-110 transition-transform" />
                  </button>
                )}
              </motion.div>
            ))
          ) : (
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-[40px] p-16 text-center">
              <div className="w-20 h-20 bg-slate-100 dark:bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Bell className="text-slate-400" size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">All caught up!</h3>
              <p className="text-slate-500 dark:text-slate-400 font-medium">You have no new notifications at the moment.</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
