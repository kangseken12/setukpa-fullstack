import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { Assignment } from '../../types';
import { DocumentIcon, ClockIcon, ChartIcon } from '../../components/icons';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const SiswaDashboard: React.FC = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await api.get('/assignments');
        setAssignments(response.data.assignments || []);
      } catch (error) {
        console.error('Error fetching assignments:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  const activeAssignments = assignments.filter(a => a.status === 'active');
  const completedAssignments = assignments.filter(a => a.paper?.status === 'graded');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold">Selamat Datang, {user?.name}!</h1>
        <p className="mt-1 opacity-90">NOSIS: {user?.nosis || '-'}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <DocumentIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Tugas Aktif</p>
              <p className="text-2xl font-bold text-gray-800">{activeAssignments.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <ChartIcon className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Selesai Dinilai</p>
              <p className="text-2xl font-bold text-gray-800">{completedAssignments.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-100 rounded-lg">
              <ClockIcon className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Deadline Terdekat</p>
              <p className="text-sm font-medium text-gray-800">
                {activeAssignments[0] 
                  ? format(new Date(activeAssignments[0].deadline), 'dd MMM yyyy', { locale: id })
                  : '-'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Assignments */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-800">Tugas Makalah Aktif</h2>
        </div>
        <div className="divide-y">
          {activeAssignments.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              Tidak ada tugas aktif saat ini
            </div>
          ) : (
            activeAssignments.map(assignment => (
              <div key={assignment.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800">{assignment.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{assignment.subject}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-gray-500">
                        Deadline: {format(new Date(assignment.deadline), 'dd MMM yyyy HH:mm', { locale: id })}
                      </span>
                      {assignment.paper && (
                        <span className={`text-xs px-2 py-1 rounded ${
                          assignment.paper.status === 'draft' ? 'bg-gray-100 text-gray-600' :
                          assignment.paper.status === 'in_progress' ? 'bg-blue-100 text-blue-600' :
                          assignment.paper.status === 'submitted' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-green-100 text-green-600'
                        }`}>
                          {assignment.paper.status === 'draft' && 'Belum Mulai'}
                          {assignment.paper.status === 'in_progress' && 'Sedang Dikerjakan'}
                          {assignment.paper.status === 'submitted' && 'Sudah Diserahkan'}
                          {assignment.paper.status === 'approved' && 'Disetujui'}
                        </span>
                      )}
                    </div>
                  </div>
                  <Link
                    to={`/editor/${assignment.id}`}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                  >
                    {assignment.paper?.status === 'draft' ? 'Mulai Kerjakan' : 'Lanjutkan'}
                  </Link>
                </div>
                
                {/* Progress bar */}
                {assignment.paper && (
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Progress: {assignment.paper.wordCount} / {assignment.totalWords} kata</span>
                      <span>{Math.round((assignment.paper.wordCount / assignment.totalWords) * 100)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${Math.min((assignment.paper.wordCount / assignment.totalWords) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default SiswaDashboard;
