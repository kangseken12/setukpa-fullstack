import React from 'react';
import { Link } from 'react-router-dom';
import { ClipboardIcon } from '../../components/icons';

const PengujiDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Penguji</h1>
        <p className="text-gray-500">Nilai makalah siswa</p>
      </div>
      <Link to="/penguji/grading" className="block bg-white rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow">
        <div className="p-3 bg-orange-100 rounded-lg w-fit mb-4">
          <ClipboardIcon className="w-6 h-6 text-orange-600" />
        </div>
        <h3 className="font-semibold text-gray-800">Daftar Penilaian</h3>
        <p className="text-sm text-gray-500 mt-1">Lihat dan nilai makalah yang sudah disetujui</p>
      </Link>
    </div>
  );
};

export default PengujiDashboard;
