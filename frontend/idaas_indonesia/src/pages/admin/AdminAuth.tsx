import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export const AdminAuth = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState('');
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/login', { username, password });
      login(res.data.token, res.data.admin, 'admin');
      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Gagal login admin');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 relative z-10">
      <div className="w-full max-w-md glass-card rounded-[2.5rem] p-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-red-400/20 to-transparent rounded-bl-full -z-10"></div>
        
        <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-rose-600 text-white rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-red-500/30">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8V7a4 4 0 00-8 0v4h8z"></path></svg>
        </div>

        <h2 className="text-3xl font-black text-slate-800 mb-2">Super Admin</h2>
        <p className="text-slate-600 font-medium mb-8">Masuk ke pusat kendali sistem IDaaS.</p>

        {error && (
          <div className="bg-red-50 text-red-500 p-4 rounded-2xl mb-6 text-sm font-medium border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Username</label>
            <input 
              type="text" 
              className="w-full px-5 py-4 bg-white/60 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all placeholder-slate-400 font-medium"
              placeholder="Username Admin"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Kata Sandi</label>
            <input 
              type="password" 
              className="w-full px-5 py-4 bg-white/60 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all placeholder-slate-400 font-medium"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <button 
            type="submit" 
            className="w-full py-4 mt-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-2xl font-bold shadow-xl shadow-red-500/20 hover:shadow-red-500/40 hover:-translate-y-1 transition-all duration-300"
          >
            Masuk sebagai Admin
          </button>
        </form>
      </div>
    </div>
  );
};
