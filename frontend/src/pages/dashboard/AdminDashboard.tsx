import React from 'react';
import { Link } from 'react-router-dom';
import { DocumentIcon, UsersIcon, ChartIcon } from '../../components/icons';

const AdminDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Admin</h1>
        <p className="text-gray-500">Kelola tugas dan penugasan</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/admin/create-assignment" className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow">
          <div className="p-3 bg-blue-100 rounded-lg w-fit mb-4">
            <DocumentIcon className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="font-semibold text-gray-800">Buat Tugas Baru</h3>
          <p className="text-sm text-gray-500 mt-1">Buat tugas makalah untuk siswa</p>
        </Link>

        <Link to="/admin/advisor-assignment" className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow">
          <div className="p-3 bg-green-100 rounded-lg w-fit mb-4">
            <UsersIcon className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="font-semibold text-gray-800">Penugasan Pembimbing</h3>
          <p className="text-sm text-gray-500 mt-1">Atur pembimbing untuk siswa</p>
        </Link>

        <Link to="/reports" className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow">
          <div className="p-3 bg-orange-100 rounded-lg w-fit mb-4">
            <ChartIcon className="w-6 h-6 text-orange-600" />
          </div>
          <h3 className="font-semibold text-gray-800">Laporan</h3>
          <p className="text-sm text-gray-500 mt-1">Lihat statistik dan laporan</p>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
