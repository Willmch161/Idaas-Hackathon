import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'citizen' | 'institution'>('citizen');
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullname, setFullname] = useState('');
  const [nik, setNik] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [category, setCategory] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const login = useAuthStore((state: any) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = `/auth/${role}/${isLogin ? 'login' : 'register'}`;
      let payload: any = { email, password };

      if (!isLogin) {
        if (role === 'citizen') {
          payload = { ...payload, fullname, nik };
        } else {
          payload = { ...payload, institution_name: institutionName, category };
        }
      }

      const res = await api.post(endpoint, payload);
      
      if (isLogin) {
        login(res.data.token, res.data.user || res.data.institution, role);
        navigate(role === 'citizen' ? '/citizen/qr' : '/institution/dashboard');
      } else {
        // Auto switch to login after register
        setIsLogin(true);
        setError('Registrasi berhasil! Silakan login.');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Terjadi kesalahan pada server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 relative z-10">
      <div className="glass-card rounded-[2.5rem] p-10 w-full max-w-md relative overflow-hidden">
        
        {/* Decorative subtle gradient inside the card */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-400/20 blur-3xl rounded-full"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-400/20 blur-3xl rounded-full"></div>

        <div className="flex gap-2 p-1.5 bg-white/40 backdrop-blur-md rounded-2xl mb-10 relative z-10 shadow-inner">
          <button 
            onClick={() => setRole('citizen')}
            className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${role === 'citizen' ? 'bg-white text-blue-600 shadow-md scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-white/30 scale-95'}`}
          >
            Warga
          </button>
          <button 
            onClick={() => setRole('institution')}
            className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${role === 'institution' ? 'bg-white text-indigo-600 shadow-md scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-white/30 scale-95'}`}
          >
            Instansi
          </button>
        </div>

        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          {isLogin ? 'Selamat Datang Kembali' : 'Buat Akun Baru'}
        </h2>
        <p className="text-slate-500 mb-6 text-sm">
          {isLogin ? 'Silakan masuk ke akun Anda' : 'Lengkapi data di bawah untuk mendaftar'}
        </p>

        {error && (
          <div className={`p-3 rounded-lg mb-6 text-sm font-medium ${error.includes('berhasil') ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && role === 'citizen' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                <input type="text" required value={fullname} onChange={e => setFullname(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="Sesuai KTP" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">NIK</label>
                <input type="text" required value={nik} onChange={e => setNik(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="16 Digit NIK" />
              </div>
            </>
          )}

          {!isLogin && role === 'institution' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Instansi</label>
                <input type="text" required value={institutionName} onChange={e => setInstitutionName(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="Contoh: RSUD Sehat" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
                <input type="text" required value={category} onChange={e => setCategory(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="Rumah Sakit, Bank, dll" />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className={`w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 outline-none transition-all ${role === 'citizen' ? 'focus:ring-blue-500 focus:border-blue-500' : 'focus:ring-indigo-500 focus:border-indigo-500'}`} placeholder="email@contoh.com" />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className={`w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 outline-none transition-all ${role === 'citizen' ? 'focus:ring-blue-500 focus:border-blue-500' : 'focus:ring-indigo-500 focus:border-indigo-500'}`} placeholder="••••••••" />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-3 rounded-xl font-bold text-white transition-all mt-6 ${role === 'citizen' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-indigo-600 hover:bg-indigo-700'} ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Memproses...' : (isLogin ? 'Masuk' : 'Daftar')}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className={`font-bold hover:underline ${role === 'citizen' ? 'text-blue-600' : 'text-indigo-600'}`}
          >
            {isLogin ? 'Daftar Sekarang' : 'Masuk di sini'}
          </button>
        </p>

      </div>
    </div>
  );
};
