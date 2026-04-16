import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Auth
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// User
import JobsPage from './pages/user/JobsPage';
import JobDetail from './pages/user/JobDetail';
import MyApplications from './pages/user/MyApplications';
import UserProfile from './pages/user/UserProfile';

// Company
import CompanyDashboard from './pages/company/CompanyDashboard';
import PostJob from './pages/company/PostJob';
import CompanyJobs from './pages/company/CompanyJobs';
import JobApplicants from './pages/company/JobApplicants';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCompanies from './pages/admin/AdminCompanies';
import AdminJobs from './pages/admin/AdminJobs';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          {/* Public */}
          <Route path="/" element={<Navigate to="/jobs" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetail />} />

          {/* User */}
          <Route path="/user/applications" element={
            <ProtectedRoute allowedRoles={['USER']}><MyApplications /></ProtectedRoute>
          } />
          <Route path="/user/profile" element={
            <ProtectedRoute allowedRoles={['USER']}><UserProfile /></ProtectedRoute>
          } />

          {/* Company */}
          <Route path="/company/dashboard" element={
            <ProtectedRoute allowedRoles={['COMPANY']}><CompanyDashboard /></ProtectedRoute>
          } />
          <Route path="/company/post-job" element={
            <ProtectedRoute allowedRoles={['COMPANY']}><PostJob /></ProtectedRoute>
          } />
          <Route path="/company/jobs" element={
            <ProtectedRoute allowedRoles={['COMPANY']}><CompanyJobs /></ProtectedRoute>
          } />
          <Route path="/company/jobs/:jobId/applicants" element={
            <ProtectedRoute allowedRoles={['COMPANY']}><JobApplicants /></ProtectedRoute>
          } />

          {/* Admin */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute allowedRoles={['ADMIN']}><AdminUsers /></ProtectedRoute>
          } />
          <Route path="/admin/companies" element={
            <ProtectedRoute allowedRoles={['ADMIN']}><AdminCompanies /></ProtectedRoute>
          } />
          <Route path="/admin/jobs" element={
            <ProtectedRoute allowedRoles={['ADMIN']}><AdminJobs /></ProtectedRoute>
          } />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
