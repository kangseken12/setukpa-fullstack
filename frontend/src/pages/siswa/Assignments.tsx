import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Assignment } from '../../types';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const Assignments: React.FC = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await api.get('/assignments');
        setAssignments(response.data.assignments || []);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAssignments();
  }, []);

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Tugas Makalah</h1>
      <div className="bg-white rounded-xl shadow-sm border divide-y">
        {assignments.map(assignment => (
          <div key={assignment.id} className="p-6 flex items-center justify-between hover:bg-gray-50">
            <div>
              <h3 className="font-semibold text-gray-800">{assignment.title}</h3>
              <p className="text-sm text-gray-500">{assignment.subject}</p>
              <p className="text-xs text-gray-400 mt-1">
                Deadline: {format(new Date(assignment.deadline), 'dd MMM yyyy HH:mm', { locale: id })}
              </p>
            </div>
            <Link to={`/editor/${assignment.id}`} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
              Kerjakan
            </Link>
          </div>
        ))}
        {assignments.length === 0 && (
          <div className="p-6 text-center text-gray-500">Tidak ada tugas</div>
        )}
      </div>
    </div>
  );
};

export default Assignments;
