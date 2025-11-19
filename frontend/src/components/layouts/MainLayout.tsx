import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  HomeIcon, 
  DocumentIcon, 
  ChartIcon, 
  UsersIcon, 
  SettingsIcon, 
  LogoutIcon,
  TemplateIcon,
  ClipboardIcon,
  AcademicIcon,
  MenuIcon,
  XIcon,
  BellIcon
} from '../icons';

const MainLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Menu items based on role
  const getMenuItems = () => {
    const baseItems = [
      { to: '/dashboard', icon: HomeIcon, label: 'Dashboard' }
    ];

    switch (user?.role) {
      case 'siswa':
        return [
          ...baseItems,
          { to: '/assignments', icon: DocumentIcon, label: 'Tugas Makalah' },
          { to: '/results', icon: ChartIcon, label: 'Nilai & Hasil' }
        ];

      case 'admin':
        return [
          ...baseItems,
          { to: '/admin/create-assignment', icon: DocumentIcon, label: 'Buat Tugas' },
          { to: '/admin/advisor-assignment', icon: UsersIcon, label: 'Penugasan Pembimbing' },
          { to: '/reports', icon: ChartIcon, label: 'Laporan' }
        ];

      case 'superadmin':
        return [
          ...baseItems,
          { to: '/superadmin/users', icon: UsersIcon, label: 'Manajemen User' },
          { to: '/superadmin/templates', icon: TemplateIcon, label: 'Manajemen Template' },
          { to: '/superadmin/angkatan', icon: AcademicIcon, label: 'Manajemen Angkatan' },
          { to: '/admin/create-assignment', icon: DocumentIcon, label: 'Buat Tugas' },
          { to: '/admin/advisor-assignment', icon: ClipboardIcon, label: 'Penugasan Pembimbing' },
          { to: '/reports', icon: ChartIcon, label: 'Laporan & Statistik' },
          { to: '/superadmin/settings', icon: SettingsIcon, label: 'Pengaturan Sistem' }
        ];

      case 'pembimbing':
        return [
          ...baseItems,
          { to: '/pembimbing/bimbingan', icon: ClipboardIcon, label: 'Daftar Bimbingan' }
        ];

      case 'penguji':
        return [
          ...baseItems,
          { to: '/penguji/grading', icon: ClipboardIcon, label: 'Daftar Penilaian' }
        ];

      default:
        return baseItems;
    }
  };

  const menuItems = getMenuItems();

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-800 text-white transition-all duration-300 flex flex-col`}>
        {/* Logo */}
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="font-bold text-lg">SETUKPA</span>
            </div>
          )}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 hover:bg-slate-700 rounded"
          >
            {sidebarOpen ? <XIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-blue-600 text-white' 
                    : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-700">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 w-full text-slate-300 hover:bg-slate-700 hover:text-white rounded-lg transition-colors"
          >
            <LogoutIcon className="w-5 h-5" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-800">
              {user?.role === 'siswa' && 'Dashboard Siswa'}
              {user?.role === 'admin' && 'Dashboard Admin'}
              {user?.role === 'superadmin' && 'Dashboard Super Admin'}
              {user?.role === 'pembimbing' && 'Dashboard Pembimbing'}
              {user?.role === 'penguji' && 'Dashboard Penguji'}
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Notifications */}
            <button className="relative p-2 text-gray-500 hover:text-gray-700">
              <BellIcon className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            
            {/* User Info */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-medium text-sm">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-gray-700">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
