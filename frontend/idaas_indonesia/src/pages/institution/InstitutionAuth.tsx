import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export const InstitutionAuth = () => {
  const [isLogin, setIsLogin] = useState(true);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [category, setCategory] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  
  const navigate = useNavigate();
  const login = useAuthStore((state: any) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const endpoint = `/auth/institution/${isLogin ? 'login' : 'register'}`;
      let payload: any = { email, password };

      if (!isLogin) {
        payload = { ...payload, institution_name: institutionName, category };
      }

      const res = await api.post(endpoint, payload);
      
      if (isLogin) {
        login(res.data.token, res.data.institution, 'institution');
        navigate('/institution/dashboard');
      } else {
        setIsLogin(true);
        setSuccessMsg('Registrasi berhasil! Akun Anda sedang dalam status PENDING dan menunggu persetujuan Admin.');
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
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-400/20 blur-3xl rounded-full -z-10"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-400/20 blur-3xl rounded-full -z-10"></div>

        <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-indigo-500/30">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m3-4h1m-1 4h1m-5 8h5"></path></svg>
        </div>

        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          {isLogin ? 'Masuk Portal Instansi' : 'Daftar Portal Instansi'}
        </h2>
        <p className="text-slate-500 mb-6 text-sm">
          {isLogin ? 'Masuk untuk mengelola akses API Anda' : 'Isi berkas untuk mendaftar layanan verifikasi'}
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 border border-red-100 p-3 rounded-lg mb-6 text-sm font-medium">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="bg-green-50 text-green-700 border border-green-100 p-4 rounded-lg mb-6 text-sm font-medium">
            <p className="font-bold mb-1">Berhasil!</p>
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Instansi</label>
                <input type="text" required value={institutionName} onChange={e => setInstitutionName(e.target.value)} className="w-full px-4 py-3 bg-white/60 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="Contoh: RSUD Sehat" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
                <input type="text" required value={category} onChange={e => setCategory(e.target.value)} className="w-full px-4 py-3 bg-white/60 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="Rumah Sakit, Bank, dll" />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Instansi</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 bg-white/60 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="email@instansi.com" />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 bg-white/60 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="••••••••" />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-4 rounded-xl font-bold text-white transition-all mt-6 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/20 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Memproses...' : (isLogin ? 'Masuk (Isi API)' : 'Daftar (Tunggu Setuju)')}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-500">
          {isLogin ? "Belum punya akun instansi? " : "Sudah punya akun? "}
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); setSuccessMsg(''); }}
            className="font-bold hover:underline text-indigo-600"
          >
            {isLogin ? 'Isi Berkas Pendaftaran' : 'Masuk di sini'}
          </button>
        </p>

      </div>
    </div>
  );
};
