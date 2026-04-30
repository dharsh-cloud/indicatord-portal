import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAuth } from './hooks/useAuth';

// Pages
import Home from './pages/Home';
import LoginChoice from './pages/LoginChoice';
import AdminLogin from './pages/AdminLogin';
import FacultyLogin from './pages/FacultyLogin';
import StudentLogin from './pages/StudentLogin';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';

// Dashboards
import AdminDashboard from './dashboards/AdminDashboard';
import FacultyDashboard from './dashboards/FacultyDashboard';
import StudentDashboard from './dashboards/StudentDashboard';

// Student Pages
import SubmitPaper from './pages/SubmitPaper';
import UploadProject from './pages/UploadProject';
import UploadPatent from './pages/UploadPatent';
import UploadCertificate from './pages/UploadCertificate';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/" />;
  if (role && user.role !== role) return <Navigate to="/" />;

  return children;
};

const DashboardLayout = ({ children }) => {
  return (
    <div className="flex h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-white overflow-hidden font-sans transition-colors duration-500">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-6 bg-slate-100/50 dark:bg-slate-900/20">
          {children}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login-choice" element={<LoginChoice />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/faculty/login" element={<FacultyLogin />} />
            <Route path="/student/login" element={<StudentLogin />} />
            <Route path="/register" element={<Register />} />

            {/* Student Routes */}
            <Route path="/student/dashboard" element={
              <ProtectedRoute role="STUDENT">
                <DashboardLayout><StudentDashboard /></DashboardLayout>
              </ProtectedRoute>
            } />
            <Route path="/student/submit-paper" element={
              <ProtectedRoute role="STUDENT">
                <DashboardLayout><SubmitPaper /></DashboardLayout>
              </ProtectedRoute>
            } />
            <Route path="/student/upload-project" element={
              <ProtectedRoute role="STUDENT">
                <DashboardLayout><UploadProject /></DashboardLayout>
              </ProtectedRoute>
            } />
            <Route path="/student/upload-patent" element={
              <ProtectedRoute role="STUDENT">
                <DashboardLayout><UploadPatent /></DashboardLayout>
              </ProtectedRoute>
            } />
            <Route path="/student/upload-certificate" element={
              <ProtectedRoute role="STUDENT">
                <DashboardLayout><UploadCertificate /></DashboardLayout>
              </ProtectedRoute>
            } />

            {/* Faculty Routes */}
            <Route path="/faculty/dashboard" element={
              <ProtectedRoute role="FACULTY">
                <DashboardLayout><FacultyDashboard /></DashboardLayout>
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute role="ADMIN">
                <DashboardLayout><AdminDashboard /></DashboardLayout>
              </ProtectedRoute>
            } />

            <Route path="/profile" element={
              <ProtectedRoute>
                <DashboardLayout><Profile /></DashboardLayout>
              </ProtectedRoute>
            } />

            <Route path="/notifications" element={
              <ProtectedRoute>
                <DashboardLayout><Notifications /></DashboardLayout>
              </ProtectedRoute>
            } />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
