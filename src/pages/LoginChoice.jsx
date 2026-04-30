import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Users, GraduationCap, ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function LoginChoice() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-white font-sans selection:bg-indigo-500/30 relative overflow-hidden flex flex-col transition-colors duration-500">
      {/* Background Glows */}
      <div className="absolute top-0 left-0 w-full h-full -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 dark:bg-indigo-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-violet-600/10 dark:bg-violet-600/20 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 w-full flex-1 flex flex-col">
        <Link to="/" className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-12 transition-all hover:-translate-x-1 font-bold text-sm group">
          <ArrowLeft size={16} className="group-hover:text-indigo-600 dark:group-hover:text-indigo-400" /> Back to home
        </Link>

        <div className="flex-1 flex flex-col justify-center items-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-16"
          >
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-6 leading-tight">
              Choose Your <span className="text-indigo-600 dark:text-indigo-400">Portal</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto text-lg font-medium">
              Select the appropriate access point to manage your innovations, reviews, or institutional data.
            </p>
          </motion.div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl"
          >
            {[
              { 
                to: "/admin/login", 
                icon: Shield, 
                title: "Administrator", 
                desc: "Institutional oversight and department management.",
                color: "from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/20",
                iconColor: "text-emerald-600 dark:text-emerald-400",
                hoverBorder: "hover:border-emerald-500/50"
              },
              { 
                to: "/faculty/login", 
                icon: Users, 
                title: "Faculty", 
                desc: "Review submissions and track department progress.",
                color: "from-indigo-500/10 to-blue-500/10 dark:from-indigo-500/20 dark:to-blue-500/20",
                iconColor: "text-indigo-600 dark:text-indigo-400",
                hoverBorder: "hover:border-indigo-500/50"
              },
              { 
                to: "/student/login", 
                icon: GraduationCap, 
                title: "Student", 
                desc: "Submit innovations and build your portfolio.",
                color: "from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20",
                iconColor: "text-violet-600 dark:text-violet-400",
                hoverBorder: "hover:border-violet-500/50"
              }
            ].map((role, idx) => (
              <motion.div key={idx} variants={itemVariants}>
                <Link 
                  to={role.to} 
                  className={`group block p-10 rounded-[40px] bg-white dark:bg-slate-900/50 backdrop-blur-xl border border-slate-200 dark:border-slate-800 transition-all duration-500 hover:-translate-y-3 ${role.hoverBorder} text-left h-full relative overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none`}
                >
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${role.color} rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700`} />
                  
                  <div className="relative z-10">
                    <div className={`w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-8 group-hover:scale-110 transition-all duration-300 ${role.iconColor} border border-slate-200 dark:border-slate-700`}>
                      <role.icon size={32} />
                    </div>
                    <h3 className="text-2xl font-black mb-4 text-slate-900 dark:text-white tracking-tight">{role.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-12 leading-relaxed font-medium">{role.desc}</p>
                    <div className={`flex items-center gap-2 font-bold text-sm ${role.iconColor}`}>
                      Enter Portal <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
