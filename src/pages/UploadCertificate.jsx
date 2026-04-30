import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createSubmission } from '../services/submissionService';
import { Trophy, Upload, CheckCircle2, Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

export default function UploadCertificate() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'Certificate',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please upload a file');
      return;
    }

    setLoading(true);
    setError('');

    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('type', formData.type);
    data.append('file', file);

    try {
      await createSubmission(data);
      setSuccess(true);
      setTimeout(() => navigate('/student/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center h-[60vh] space-y-6 text-center"
      >
        <div className="w-24 h-24 bg-purple-50 dark:bg-purple-900/20 rounded-full flex items-center justify-center border border-purple-100 dark:border-purple-900/30 shadow-sm">
          <CheckCircle2 className="text-purple-600 dark:text-purple-400" size={48} />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Certificate Uploaded!</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium max-w-md">Your achievement has been recorded. You will be redirected shortly.</p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto py-8"
    >
      <div className="mb-10">
        <button 
          onClick={() => navigate('/student/dashboard')}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 font-bold text-sm mb-6 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">Upload Innovation Certificate</h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium">Add certifications from workshops, courses, or competitions.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-10 rounded-[40px] shadow-xl shadow-slate-200/50 dark:shadow-none transition-all">
        {error && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 px-4 py-3 rounded-2xl text-sm flex items-center gap-2 font-bold"
          >
            <AlertCircle size={18} /> {error}
          </motion.div>
        )}

        <div className="space-y-8">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ml-1">Certificate Title</label>
            <input 
              type="text" 
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 px-6 focus:border-purple-500 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all font-medium text-slate-700 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
              placeholder="e.g. Advanced Machine Learning Specialization"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ml-1">Issuing Organization / Details</label>
            <textarea 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 px-6 focus:border-purple-500 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all h-40 resize-none font-medium text-slate-700 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
              placeholder="Who issued the certificate and what was the duration?"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ml-1">Upload Certificate (JPG/PNG/PDF)</label>
            <div className={`
              border-2 border-dashed rounded-3xl p-12 text-center transition-all
              ${file ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-900/10' : 'border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-500/50 bg-slate-50 dark:bg-slate-800/50'}
            `}>
              <input 
                type="file" 
                id="file-upload"
                className="hidden" 
                onChange={(e) => setFile(e.target.files[0])}
                accept=".pdf,.jpg,.jpeg,.png"
              />
              <label htmlFor="file-upload" className="cursor-pointer block">
                <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 transition-all ${file ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' : 'bg-white dark:bg-slate-700 text-slate-400 dark:text-slate-500 shadow-sm'}`}>
                  {file ? <CheckCircle2 size={40} /> : <Upload size={40} />}
                </div>
                <p className="text-slate-900 dark:text-white font-extrabold text-lg mb-1">
                  {file ? file.name : 'Click to upload or drag and drop'}
                </p>
                <p className="text-slate-500 dark:text-slate-400 font-medium">JPG, PNG or PDF (Max 5MB)</p>
              </label>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row gap-4">
          <button 
            type="button" 
            onClick={() => navigate('/student/dashboard')}
            className="flex-1 px-8 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={loading}
            className="flex-[2] bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-200 dark:shadow-none disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Upload Certificate'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
