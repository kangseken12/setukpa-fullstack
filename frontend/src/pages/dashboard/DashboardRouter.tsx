import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

// Import all dashboards
import SiswaDashboard from './SiswaDashboard';
import AdminDashboard from './AdminDashboard';
import SuperAdminDashboard from './SuperAdminDashboard';
import PembimbingDashboard from './PembimbingDashboard';
import PengujiDashboard from './PengujiDashboard';

const DashboardRouter: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  switch (user.role) {
    case 'siswa':
      return <SiswaDashboard />;
    case 'admin':
      return <AdminDashboard />;
    case 'superadmin':
      return <SuperAdminDashboard />;
    case 'pembimbing':
      return <PembimbingDashboard />;
    case 'penguji':
      return <PengujiDashboard />;
    default:
      return <div>Role tidak dikenali</div>;
  }
};

export default DashboardRouter;
