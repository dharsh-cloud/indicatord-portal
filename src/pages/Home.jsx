import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Shield, 
  Users, 
  GraduationCap, 
  ArrowRight, 
  Zap, 
  Award, 
  BarChart3, 
  ChevronRight, 
  Globe, 
  Cpu, 
  Rocket, 
  Sparkles, 
  CheckCircle2, 
  TrendingUp, 
  Layers,
  FileText,
  Activity,
  Search,
  MessageSquare,
  Star,
  Database,
  Cloud,
  Lock,
  Lightbulb,
  Briefcase,
  Trophy,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon,
  Moon,
  Sun,
  Menu,
  X,
  Settings,
  ExternalLink,
  Github,
  Twitter,
  Linkedin,
  Mail
} from 'lucide-react';
import { motion, useScroll, useTransform, useSpring, useInView, AnimatePresence } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useTheme } from '../context/ThemeContext';

// --- Components ---

const FloatingBlob = ({ color, size, top, left, delay = 0 }) => (
  <motion.div
    animate={{
      x: [0, 30, -20, 0],
      y: [0, -50, 20, 0],
      scale: [1, 1.1, 0.9, 1],
    }}
    transition={{
      duration: 20,
      repeat: Infinity,
      delay,
      ease: "linear"
    }}
    className={`absolute rounded-full blur-[100px] opacity-10 dark:opacity-20 -z-10 ${color} ${size}`}
    style={{ top, left }}
  />
);

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-300 shadow-sm"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
};

const IndicatorCard = ({ icon: Icon, title, desc, delay, illustration }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5 }}
    whileHover={{ y: -8, transition: { duration: 0.3 } }}
    className="relative group p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 backdrop-blur-xl hover:shadow-2xl hover:shadow-indigo-500/10 dark:hover:border-indigo-500/50 transition-all duration-500 overflow-hidden"
  >
    <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur opacity-0 group-hover:opacity-10 transition duration-500" />
    <div className="relative z-10">
      <div className="mb-6 w-12 h-12 flex items-center justify-center bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
        <Icon className="text-indigo-600 dark:text-indigo-400" size={24} />
      </div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 tracking-tight">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
      
      {/* Small graphical illustration placeholder */}
      <div className="mt-6 h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          whileInView={{ width: '100%' }}
          transition={{ delay: delay + 0.5, duration: 1 }}
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
        />
      </div>
    </div>
  </motion.div>
);

const BenefitCard = ({ icon: Icon, title, desc, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay }}
    className="p-8 rounded-3xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-indigo-500/30 transition-all duration-500 group shadow-sm hover:shadow-xl"
  >
    <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl flex items-center justify-center mb-6 border border-indigo-100 dark:border-indigo-500/20 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500">
      <Icon size={22} className="text-indigo-600 dark:text-indigo-400 group-hover:text-white transition-colors" />
    </div>
    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">{title}</h3>
    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
  </motion.div>
);

const Counter = ({ value, label, icon: Icon }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const endValue = value.replace(/,/g, '').replace(/\+/g, '');
      const end = parseInt(endValue);
      const duration = 2000;
      const increment = end / (duration / 16);
      
      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setCount(end);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 16);
      return () => clearInterval(timer);
    }
  }, [isInView, value]);

  return (
    <div ref={ref} className="flex flex-col items-center p-6 rounded-3xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 backdrop-blur-sm shadow-sm">
      <div className="mb-4 p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl text-indigo-600 dark:text-indigo-400">
        <Icon size={24} />
      </div>
      <p className="text-4xl font-black text-slate-900 dark:text-white mb-1 tracking-tighter">
        {count.toLocaleString()}{value.includes('+') ? '+' : ''}
      </p>
      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest text-center">{label}</p>
    </div>
  );
};

const SuccessStoryCard = ({ category, title, desc, icon: Icon, delay }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    transition={{ delay }}
    className="group rounded-3xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 overflow-hidden hover:shadow-2xl transition-all duration-500"
  >
    <div className="h-48 flex items-center justify-center bg-slate-100 dark:bg-white/5 relative">
      <div className="w-20 h-20 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform duration-700">
        <Icon size={40} />
      </div>
      <div className="absolute top-4 left-4">
        <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest">
          {category}
        </span>
      </div>
    </div>
    <div className="p-6">
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
        {title}
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">
        {desc}
      </p>
      <Link to="#" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 group/link">
        Learn More <ChevronRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
      </Link>
    </div>
  </motion.div>
);

// --- Main Page ---

export default function Home() {
  const containerRef = useRef(null);
  const { theme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Mock Data for Charts
  const growthData = [
    { name: '2020', value: 400 },
    { name: '2021', value: 600 },
    { name: '2022', value: 800 },
    { name: '2023', value: 1200 },
    { name: '2024', value: 1500 },
    { name: '2025', value: 2100 },
  ];

  const deptData = [
    { name: 'CS', value: 85 },
    { name: 'Robotics', value: 72 },
    { name: 'Biotech', value: 68 },
    { name: 'Physics', value: 55 },
    { name: 'Arts', value: 42 },
  ];

  const patentData = [
    { name: 'Filed', value: 458, color: '#6366f1' },
    { name: 'Approved', value: 212, color: '#10b981' },
    { name: 'Pending', value: 184, color: '#f59e0b' },
  ];

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-200 font-sans selection:bg-indigo-500/30 overflow-x-hidden transition-colors duration-500">
      
      {/* Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_0%,_rgba(79,70,229,0.08)_0%,_transparent_50%)] dark:bg-[radial-gradient(circle_at_50%_0%,_rgba(79,70,229,0.15)_0%,_transparent_50%)]"></div>
        
        <FloatingBlob color="bg-indigo-400 dark:bg-indigo-600" size="w-[60%] h-[60%]" top="-10%" left="-10%" delay={0} />
        <FloatingBlob color="bg-purple-400 dark:bg-purple-600" size="w-[50%] h-[50%]" top="40%" left="60%" delay={2} />
        <FloatingBlob color="bg-cyan-400 dark:bg-blue-600" size="w-[40%] h-[40%]" top="70%" left="-5%" delay={4} />
        
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000005_1px,transparent_1px),linear-gradient(to_bottom,#00000005_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-50 border-b border-slate-200 dark:border-white/5 bg-white/70 dark:bg-[#020617]/40 backdrop-blur-2xl transition-colors duration-500">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:rotate-12 transition-transform duration-500">
              <Zap className="text-white" size={20} fill="currentColor" />
            </div>
            <span className="text-lg font-black tracking-tighter text-slate-900 dark:text-white">Innovation<span className="text-indigo-600 dark:text-indigo-400">Portal</span></span>
          </motion.div>
          
          <div className="hidden md:flex items-center gap-8">
            {['Indicators', 'Analytics', 'Metrics', 'Success', 'Benefits'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-[10px] font-black text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors uppercase tracking-[0.2em]">
                {item}
              </a>
            ))}
          </div>

          <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex items-center gap-3"
          >
            <ThemeToggle />
            <div className="hidden sm:flex items-center gap-3">
              <Link to="/login-choice" className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors px-2">Sign In</Link>
              <Link to="/register" className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl font-bold text-xs transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-indigo-600/20">
                Get Started
              </Link>
            </div>
            <button className="md:hidden p-2 text-slate-600 dark:text-slate-400" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </motion.div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="fixed top-16 left-0 w-full bg-white dark:bg-slate-900 z-40 border-b border-slate-200 dark:border-white/10 md:hidden overflow-hidden"
          >
            <div className="p-6 flex flex-col gap-4">
              {['Indicators', 'Analytics', 'Metrics', 'Success', 'Benefits'].map((item) => (
                <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setIsMenuOpen(false)} className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600">
                  {item}
                </a>
              ))}
              <hr className="border-slate-100 dark:border-white/5" />
              <Link to="/login-choice" className="text-sm font-bold text-slate-600 dark:text-slate-300">Sign In</Link>
              <Link to="/register" className="bg-indigo-600 text-white px-5 py-3 rounded-xl font-bold text-sm text-center">Get Started</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Hero Section */}
      <header className="relative pt-32 pb-20 md:pt-48 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-white/5 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-8 border border-indigo-100 dark:border-white/10 backdrop-blur-md">
              <Sparkles size={14} />
              Next-Gen Innovation Tracking
            </div>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter text-slate-900 dark:text-white mb-6 leading-[1.1]">
              Empowering Innovation <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500">Across Institutions.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-xl mb-10 leading-relaxed font-medium">
              A modern platform that tracks research output, patents, innovation projects, and institutional achievements. Showcase your brilliance to the world.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/login-choice" className="group relative">
                <div className="absolute -inset-1 bg-indigo-600 rounded-2xl blur-lg opacity-20 group-hover:opacity-40 transition duration-500"></div>
                <div className="relative bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl text-base font-bold transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/20">
                  Explore Indicators <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
              <Link to="/login-choice" className="bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-900 dark:text-white px-8 py-4 rounded-2xl text-base font-bold transition-all border border-slate-200 dark:border-white/10 backdrop-blur-md flex items-center justify-center gap-2">
                Access Dashboard <Activity size={18} />
              </Link>
            </div>

            <div className="mt-12 flex items-center justify-center lg:justify-start gap-3">
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 dark:bg-white/5 border border-indigo-100 dark:border-white/10">
                <Globe size={14} className="text-indigo-600 dark:text-indigo-400" />
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  Trusted by <span className="text-slate-900 dark:text-white">50+ Institutions</span> worldwide
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            {/* Dashboard Mockup Shell */}
            <div className="relative z-10 rounded-[2.5rem] overflow-hidden border border-slate-200 dark:border-white/10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] bg-white dark:bg-slate-900 transition-colors duration-500">
              {/* Browser Header */}
              <div className="h-12 border-b border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-white/5 flex items-center px-6 justify-between">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400/40" />
                  <div className="w-3 h-3 rounded-full bg-amber-400/40" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400/40" />
                </div>
                <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                  <Lock size={10} className="text-slate-400" />
                  <div className="w-32 h-2 bg-slate-200 dark:bg-white/10 rounded-full" />
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-white/10" />
                </div>
              </div>

              {/* Dashboard Content */}
              <div className="flex h-[450px]">
                {/* Sidebar */}
                <div className="w-16 border-r border-slate-100 dark:border-white/5 p-4 flex flex-col gap-6 items-center">
                  {[Zap, BarChart3, Database, Users, Settings].map((Icon, i) => (
                    <div key={i} className={`p-2 rounded-xl ${i === 0 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400'}`}>
                      <Icon size={18} />
                    </div>
                  ))}
                </div>

                {/* Main View */}
                <div className="flex-1 p-6 overflow-hidden flex flex-col gap-6">
                  <div className="flex justify-between items-center">
                    <div className="space-y-1">
                      <div className="w-32 h-3 bg-slate-200 dark:bg-white/10 rounded-full" />
                      <div className="w-48 h-5 bg-slate-900 dark:bg-white rounded-full" />
                    </div>
                    <div className="flex gap-2">
                      <div className="w-20 h-8 rounded-lg bg-indigo-600/10 border border-indigo-600/20" />
                      <div className="w-20 h-8 rounded-lg bg-slate-900 dark:bg-white" />
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="p-4 rounded-2xl border border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02]">
                        <div className="w-12 h-2 bg-slate-300 dark:bg-white/10 rounded-full mb-3" />
                        <div className="w-20 h-6 bg-slate-900 dark:bg-white rounded-full" />
                      </div>
                    ))}
                  </div>

                  {/* Large Chart Area */}
                  <div className="flex-1 rounded-2xl border border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] p-6 relative overflow-hidden">
                    <div className="absolute inset-0 flex items-end justify-around px-8 pb-8">
                      {[40, 70, 45, 90, 65, 80, 50, 85, 60, 75, 40, 95].map((h, i) => (
                        <motion.div 
                          key={i}
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ delay: i * 0.05, duration: 1 }}
                          className="w-full mx-1 bg-gradient-to-t from-indigo-600 to-purple-500 rounded-t-lg opacity-40"
                        />
                      ))}
                    </div>
                    <div className="relative z-10 flex flex-col gap-2">
                      <div className="w-40 h-3 bg-slate-900 dark:bg-white rounded-full opacity-20" />
                      <div className="w-24 h-2 bg-slate-900 dark:bg-white rounded-full opacity-10" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating UI Elements */}
            <motion.div 
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-10 -right-10 p-5 rounded-3xl bg-white dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-2xl z-20"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl text-emerald-600">
                  <TrendingUp size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Live Growth</p>
                  <p className="text-xl font-black text-slate-900 dark:text-white">+24.8%</p>
                </div>
              </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 20, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-10 -left-10 p-5 rounded-3xl bg-white dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-2xl z-20"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-50 dark:bg-purple-500/10 rounded-xl text-purple-600">
                  <Award size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">New Patents</p>
                  <p className="text-xl font-black text-slate-900 dark:text-white">458</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </header>

      {/* 2. Innovation Indicators Section */}
      <section id="indicators" className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-4 tracking-tighter">Innovation <span className="text-indigo-600 dark:text-indigo-400">Indicators.</span></h2>
            <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg font-medium max-w-2xl mx-auto">Comprehensive tracking of the metrics that define academic and research excellence.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            <IndicatorCard 
              icon={FileText} 
              title="Research Publications" 
              desc="Track and showcase high-impact journals, conference papers, and citations."
              delay={0.1} 
            />
            <IndicatorCard 
              icon={Award} 
              title="Patents & IP" 
              desc="Manage intellectual property filings, approvals, and commercialization status."
              delay={0.2} 
            />
            <IndicatorCard 
              icon={Lightbulb} 
              title="Innovation Projects" 
              desc="Monitor ongoing breakthroughs, collaborative research, and student-led initiatives."
              delay={0.3} 
            />
            <IndicatorCard 
              icon={TrendingUp} 
              title="Research Grants" 
              desc="Visualize funding sources, grant utilization, and financial impact of research."
              delay={0.4} 
            />
            <IndicatorCard 
              icon={Trophy} 
              title="Awards & Achievements" 
              desc="Celebrate institutional recognitions, faculty honors, and student competition wins."
              delay={0.5} 
            />
            <IndicatorCard 
              icon={Briefcase} 
              title="Startups & Entrepreneurship" 
              desc="Track campus incubators, spin-offs, and entrepreneurial success stories."
              delay={0.6} 
            />
          </div>
        </div>
      </section>

      {/* 3. Innovation Analytics Preview */}
      <section id="analytics" className="py-24 md:py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-4 tracking-tighter">Precision <span className="text-indigo-600 dark:text-indigo-400">Analytics.</span></h2>
            <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg font-medium max-w-2xl mx-auto">Real-time data visualization of your institution's innovation trajectory.</p>
          </div>

          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative bg-white dark:bg-[#0f172a]/90 backdrop-blur-3xl border border-slate-200 dark:border-white/10 rounded-[2.5rem] md:rounded-[4rem] overflow-hidden shadow-2xl p-6 md:p-12"
          >
            <div className="grid grid-cols-12 gap-6 md:gap-8">
              {/* Chart 1: Output Growth */}
              <div className="col-span-12 lg:col-span-8 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5 p-6 md:p-10">
                <div className="flex justify-between items-center mb-8">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <LineChartIcon className="text-indigo-600 dark:text-indigo-400" size={18} /> Research Output Growth
                  </h4>
                  <div className="px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[9px] font-black uppercase tracking-widest">Live Analytics</div>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <AreaChart data={growthData}>
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorPurple" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? "#ffffff10" : "#00000005"} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: theme === 'dark' ? '#1e293b' : '#fff', 
                          border: 'none', 
                          borderRadius: '16px', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          color: theme === 'dark' ? '#fff' : '#000' 
                        }} 
                      />
                      <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorValue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Patent Distribution */}
              <div className="col-span-12 lg:col-span-4 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5 p-6 md:p-10">
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-2">
                  <PieChartIcon className="text-purple-600 dark:text-purple-400" size={18} /> Patent Status
                </h4>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <PieChart>
                      <Pie
                        data={patentData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={8}
                        dataKey="value"
                      >
                        {patentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#fff', border: 'none', borderRadius: '12px', color: theme === 'dark' ? '#fff' : '#000', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 space-y-2">
                  {patentData.map((item) => (
                    <div key={item.name} className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{item.name}</span>
                      </div>
                      <span className="text-xs font-black text-slate-900 dark:text-white">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chart 3: Dept Score */}
              <div className="col-span-12 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5 p-6 md:p-10">
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-2">
                  <BarChart3 className="text-emerald-600 dark:text-emerald-400" size={18} /> Department Comparison
                </h4>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart data={deptData}>
                      <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" />
                          <stop offset="100%" stopColor="#34d399" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? "#ffffff10" : "#00000005"} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: theme === 'dark' ? '#1e293b' : '#fff', 
                          border: 'none', 
                          borderRadius: '16px', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                        }} 
                      />
                      <Bar dataKey="value" fill="url(#barGradient)" radius={[10, 10, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. Impact Metrics */}
      <section id="metrics" className="py-24 md:py-32 border-y border-slate-200 dark:border-white/5 bg-white/50 dark:bg-white/[0.01]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-12">
            <Counter value="1,240+" label="Research Papers" icon={FileText} />
            <Counter value="458+" label="Patents Filed" icon={Award} />
            <Counter value="890+" label="Active Projects" icon={Rocket} />
            <Counter value="24" label="Departments" icon={Users} />
          </div>
        </div>
      </section>

      {/* 5. Featured Innovations */}
      <section id="success" className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-16">
            <div className="max-w-2xl">
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-4 tracking-tighter">Featured <span className="text-indigo-600 dark:text-indigo-400">Innovations.</span></h2>
              <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg font-medium">Showcasing the breakthroughs that are shaping the future of technology and society.</p>
            </div>
            <div className="pb-2">
              <Link to="#" className="group text-indigo-600 dark:text-white font-black text-xs uppercase tracking-widest flex items-center gap-2">
                View All Projects <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <SuccessStoryCard 
              category="Robotics" 
              title="Autonomous Drone Swarm" 
              desc="Next-generation drone technology for real-time agricultural monitoring and disaster response."
              icon={Cpu}
              delay={0.1} 
            />
            <SuccessStoryCard 
              category="Biotech" 
              title="CRISPR Diagnostic Kit" 
              desc="A rapid, low-cost diagnostic tool for identifying viral pathogens in remote areas."
              icon={Activity}
              delay={0.2} 
            />
            <SuccessStoryCard 
              category="Energy" 
              title="Perovskite Solar Cells" 
              desc="High-efficiency solar cells that can be printed on flexible surfaces for urban integration."
              icon={Zap}
              delay={0.3} 
            />
          </div>
        </div>
      </section>

      {/* 6. Why Use This Portal */}
      <section id="benefits" className="py-24 md:py-32 bg-slate-100/50 dark:bg-black/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-4 tracking-tighter">Why Use <span className="text-indigo-600 dark:text-indigo-400">This Portal?</span></h2>
            <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg font-medium max-w-2xl mx-auto">The ultimate infrastructure for modern research-driven institutions.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <BenefitCard 
              icon={Database} 
              title="Centralized Tracking" 
              desc="A single source of truth for every research paper, project, and patent." 
              delay={0.1} 
            />
            <BenefitCard 
              icon={Activity} 
              title="Real-Time Insights" 
              desc="Instant analytics into your institution's innovation performance." 
              delay={0.2} 
            />
            <BenefitCard 
              icon={PieChartIcon} 
              title="Dept Rankings" 
              desc="Granular data on departmental contributions and growth." 
              delay={0.3} 
            />
            <BenefitCard 
              icon={Star} 
              title="Recognition" 
              desc="Celebrate and showcase the brilliance of your faculty and students." 
              delay={0.4} 
            />
          </div>
        </div>
      </section>

      {/* 7. Call To Action */}
      <section className="py-32 md:py-48 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="p-12 md:p-20 rounded-[3rem] bg-indigo-600 text-white text-center relative overflow-hidden shadow-2xl shadow-indigo-600/40"
          >
            {/* Abstract background for CTA */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay" />
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,_#ffffff_0%,_transparent_70%)]" />
            </div>

            <h2 className="text-4xl md:text-6xl font-black mb-8 tracking-tighter leading-tight">
              Drive Innovation Excellence <br /> In Your Institution.
            </h2>
            <p className="text-lg md:text-xl text-indigo-100 mb-12 font-medium max-w-2xl mx-auto leading-relaxed">
              Scale your impact and track every breakthrough with the world's most advanced innovation portal.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/register" className="bg-white text-indigo-600 px-10 py-4 rounded-2xl text-lg font-bold hover:bg-slate-100 transition-all shadow-xl">
                Get Started
              </Link>
              <Link to="#" className="bg-indigo-700/50 hover:bg-indigo-700/70 text-white px-10 py-4 rounded-2xl text-lg font-bold transition-all border border-indigo-400/30 backdrop-blur-md">
                Request Demo
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="py-20 border-t border-slate-200 dark:border-white/5 bg-white dark:bg-black/40 transition-colors duration-500">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-20">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <Zap className="text-white" size={22} fill="currentColor" />
                </div>
                <span className="text-xl font-black tracking-tighter text-slate-900 dark:text-white">Innovation<span className="text-indigo-600 dark:text-indigo-400">Portal</span></span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-base max-w-sm leading-relaxed font-medium mb-8">
                The world's most advanced platform for institutional innovation tracking, research management, and impact analytics.
              </p>
              <div className="flex gap-4">
                {[Twitter, Linkedin, Github, Mail].map((Icon, i) => (
                  <Link key={i} to="#" className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-indigo-600 hover:text-white transition-all duration-300">
                    <Icon size={18} />
                  </Link>
                ))}
              </div>
            </div>
            
            <div className="md:col-span-2">
              <h4 className="text-slate-900 dark:text-white font-black text-[10px] uppercase tracking-[0.2em] mb-8">Platform</h4>
              <div className="flex flex-col gap-4">
                {['About Portal', 'Documentation', 'Indicators', 'Analytics'].map((item) => (
                  <Link key={item} to="#" className="text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors">{item}</Link>
                ))}
              </div>
            </div>
            
            <div className="md:col-span-2">
              <h4 className="text-slate-900 dark:text-white font-black text-[10px] uppercase tracking-[0.2em] mb-8">Company</h4>
              <div className="flex flex-col gap-4">
                {['Contact', 'Privacy Policy', 'Terms', 'Support'].map((item) => (
                  <Link key={item} to="#" className="text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors">{item}</Link>
                ))}
              </div>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-slate-900 dark:text-white font-black text-[10px] uppercase tracking-[0.2em] mb-8">Newsletter</h4>
              <p className="text-slate-500 dark:text-slate-400 text-xs mb-6 font-medium">Get the latest updates on research and innovation.</p>
              <div className="relative">
                <input type="email" placeholder="Email address" className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-indigo-500 transition-colors text-slate-900 dark:text-white" />
                <button className="absolute right-1.5 top-1.5 bg-indigo-600 p-1.5 rounded-lg text-white hover:bg-indigo-500 transition-colors">
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
          
          <div className="pt-10 border-t border-slate-200 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
            <p>© 2026 Innovation Excellence Indicators Portal. All rights reserved.</p>
            <div className="flex gap-8">
              <p className="flex items-center gap-1"><Globe size={12} /> Global Platform</p>
              <p className="flex items-center gap-1"><Shield size={12} /> Secure Infrastructure</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
