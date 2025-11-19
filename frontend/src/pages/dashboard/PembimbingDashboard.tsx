import React from 'react';
import { Link } from 'react-router-dom';
import { ClipboardIcon } from '../../components/icons';

const PembimbingDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Pembimbing</h1>
        <p className="text-gray-500">Kelola bimbingan siswa</p>
      </div>
      <Link to="/pembimbing/bimbingan" className="block bg-white rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow">
        <div className="p-3 bg-green-100 rounded-lg w-fit mb-4">
          <ClipboardIcon className="w-6 h-6 text-green-600" />
        </div>
        <h3 className="font-semibold text-gray-800">Daftar Bimbingan</h3>
        <p className="text-sm text-gray-500 mt-1">Lihat dan review makalah siswa bimbingan</p>
      </Link>
    </div>
  );
};

export default PembimbingDashboard;
