import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { LockIcon } from '../../components/icons';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const success = await login({ email, password });
    
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Email atau password salah');
    }
    
    setIsLoading(false);
  };

  // Quick login buttons for demo
  const quickLogin = async (email: string, password: string) => {
    setEmail(email);
    setPassword(password);
    setIsLoading(true);
    const success = await login({ email, password });
    if (success) {
      navigate('/dashboard');
    }
    setIsLoading(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
      {/* Logo */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-600 rounded-xl mx-auto mb-4 flex items-center justify-center">
          <span className="text-white font-bold text-2xl">S</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-800">SETUKPA</h1>
        <p className="text-gray-500 mt-1">Sistem Manajemen Makalah Digital</p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="email@setukpa.ac.id"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="••••••••"
            required
          />
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          ) : (
            <>
              <LockIcon className="w-5 h-5" />
              Masuk
            </>
          )}
        </button>
      </form>

      {/* Demo Quick Login */}
      <div className="mt-6 pt-6 border-t">
        <p className="text-sm text-gray-500 text-center mb-3">Demo Quick Login:</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => quickLogin('superadmin@setukpa.ac.id', 'admin123')}
            className="px-3 py-2 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
          >
            Super Admin
          </button>
          <button
            type="button"
            onClick={() => quickLogin('admin@setukpa.ac.id', 'admin123')}
            className="px-3 py-2 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => quickLogin('jane.smith@setukpa.ac.id', 'pembimbing123')}
            className="px-3 py-2 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200"
          >
            Pembimbing
          </button>
          <button
            type="button"
            onClick={() => quickLogin('john.doe@setukpa.ac.id', 'penguji123')}
            className="px-3 py-2 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200"
          >
            Penguji
          </button>
          <button
            type="button"
            onClick={() => quickLogin('budi.santoso@siswa.setukpa.ac.id', 'siswa123')}
            className="px-3 py-2 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 col-span-2"
          >
            Siswa (Budi Santoso)
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
