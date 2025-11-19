import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// Layouts
import MainLayout from './components/layouts/MainLayout';
import AuthLayout from './components/layouts/AuthLayout';

// Auth Pages
import Login from './pages/auth/Login';

// Dashboard Pages
import DashboardRouter from './pages/dashboard/DashboardRouter';

// Siswa Pages
import Assignments from './pages/siswa/Assignments';
import Editor from './pages/siswa/Editor';
import Results from './pages/siswa/Results';

// Admin Pages
import CreateAssignment from './pages/admin/CreateAssignment';
import ChapterSchedule from './pages/admin/ChapterSchedule';
import AdvisorAssignment from './pages/admin/AdvisorAssignment';

// Super Admin Pages
import UserManagement from './pages/superadmin/UserManagement';
import TemplateManagement from './pages/superadmin/TemplateManagement';
import TemplateEditor from './pages/superadmin/TemplateEditor';
import SystemSettings from './pages/superadmin/SystemSettings';
import AngkatanManagement from './pages/superadmin/AngkatanManagement';

// Pembimbing Pages
import BimbinganList from './pages/pembimbing/BimbinganList';
import ReviewPaper from './pages/pembimbing/ReviewPaper';

// Penguji Pages
import GradingList from './pages/penguji/GradingList';
import GradePaper from './pages/penguji/GradePaper';

// Shared Pages
import Reports from './pages/shared/Reports';
import DownloadPaper from './pages/shared/DownloadPaper';

// Protected Route Component
const ProtectedRoute: React.FC<{ 
  children: React.ReactNode; 
  allowedRoles?: string[];
}> = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
        } />
      </Route>

      {/* Protected Routes */}
      <Route element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        {/* Dashboard - redirects based on role */}
        <Route path="/dashboard" element={<DashboardRouter />} />

        {/* Siswa Routes */}
        <Route path="/assignments" element={
          <ProtectedRoute allowedRoles={['siswa']}>
            <Assignments />
          </ProtectedRoute>
        } />
        <Route path="/editor/:id" element={
          <ProtectedRoute allowedRoles={['siswa']}>
            <Editor />
          </ProtectedRoute>
        } />
        <Route path="/results" element={
          <ProtectedRoute allowedRoles={['siswa']}>
            <Results />
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin/create-assignment" element={
          <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
            <CreateAssignment />
          </ProtectedRoute>
        } />
        <Route path="/admin/schedule/:id" element={
          <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
            <ChapterSchedule />
          </ProtectedRoute>
        } />
        <Route path="/admin/advisor-assignment" element={
          <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
            <AdvisorAssignment />
          </ProtectedRoute>
        } />

        {/* Super Admin Routes */}
        <Route path="/superadmin/users" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <UserManagement />
          </ProtectedRoute>
        } />
        <Route path="/superadmin/templates" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <TemplateManagement />
          </ProtectedRoute>
        } />
        <Route path="/superadmin/templates/:id" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <TemplateEditor />
          </ProtectedRoute>
        } />
        <Route path="/superadmin/angkatan" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <AngkatanManagement />
          </ProtectedRoute>
        } />
        <Route path="/superadmin/settings" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <SystemSettings />
          </ProtectedRoute>
        } />

        {/* Pembimbing Routes */}
        <Route path="/pembimbing/bimbingan" element={
          <ProtectedRoute allowedRoles={['pembimbing']}>
            <BimbinganList />
          </ProtectedRoute>
        } />
        <Route path="/pembimbing/review/:id" element={
          <ProtectedRoute allowedRoles={['pembimbing']}>
            <ReviewPaper />
          </ProtectedRoute>
        } />

        {/* Penguji Routes */}
        <Route path="/penguji/grading" element={
          <ProtectedRoute allowedRoles={['penguji']}>
            <GradingList />
          </ProtectedRoute>
        } />
        <Route path="/penguji/grade/:id" element={
          <ProtectedRoute allowedRoles={['penguji']}>
            <GradePaper />
          </ProtectedRoute>
        } />

        {/* Shared Routes */}
        <Route path="/reports" element={
          <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
            <Reports />
          </ProtectedRoute>
        } />
        <Route path="/download/:id" element={<DownloadPaper />} />
      </Route>

      {/* Redirect root to dashboard or login */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      
      {/* 404 */}
      <Route path="*" element={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
            <p className="text-gray-600 mb-4">Halaman tidak ditemukan</p>
            <a href="/dashboard" className="text-blue-600 hover:underline">
              Kembali ke Dashboard
            </a>
          </div>
        </div>
      } />
    </Routes>
  );
};

export default App;
