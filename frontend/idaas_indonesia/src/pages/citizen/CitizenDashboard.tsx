import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import { QRIdentity } from './QRIdentity';
import { RegisterKTP } from './RegisterKTP';

export const CitizenDashboard = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'profile' | 'qr' | 'nfc' | 'history' | 'permissions' | 'security'>('qr');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex flex-col flex-1 relative z-10 w-full max-w-5xl mx-auto">
      {/* Header Profile */}
      <div className="flex items-center justify-between mb-8 px-2">
        <div>
          <p className="text-sm text-slate-500 font-medium tracking-wide uppercase">Portal Warga</p>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Halo, {user?.fullname}</h1>
        </div>
        <button onClick={handleLogout} className="w-12 h-12 rounded-2xl glass-panel flex items-center justify-center text-slate-500 hover:text-red-500 hover:border-red-200 hover:bg-white transition-all shadow-sm">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
        </button>
      </div>

      {/* Tabs Menu */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {[
          { id: 'profile', label: 'Profil', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
          { id: 'qr', label: 'QR Dinamis', icon: 'M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z' },
          { id: 'nfc', label: 'Manajemen KTP', icon: 'M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2' },
          { id: 'history', label: 'Riwayat Akses', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
          { id: 'permissions', label: 'Manajemen Izin', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' 
              : 'glass-panel text-slate-600 hover:bg-white/60'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={tab.icon}></path>
            </svg>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="w-full transition-all duration-500 animate-fade-in">
        {activeTab === 'profile' && (
          <div className="glass-card rounded-[2.5rem] p-8 text-center min-h-[400px] flex flex-col items-center justify-center">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4 shadow-xl">
              {user?.fullname?.charAt(0)}
            </div>
            <h2 className="text-2xl font-bold text-slate-800">{user?.fullname}</h2>
            <p className="text-slate-500 mb-6">{user?.email}</p>
            <div className="w-full max-w-sm text-left bg-slate-50 p-4 rounded-2xl">
              <p className="text-sm font-bold text-slate-500 mb-1">NIK</p>
              <p className="font-medium text-slate-800">{user?.nik || 'Belum diatur'}</p>
            </div>
          </div>
        )}

        {activeTab === 'qr' && (
          <div className="-mt-8">
            <QRIdentity />
          </div>
        )}

        {activeTab === 'nfc' && (
          <div className="glass-card rounded-[2.5rem] p-8 min-h-[400px]">
            <RegisterKTP />
          </div>
        )}

        {activeTab === 'history' && (
          <div className="glass-card rounded-[2.5rem] p-8 text-center min-h-[400px] flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Riwayat Akses</h3>
            <p className="text-slate-500">Fitur ini akan menampilkan catatan instansi yang pernah memindai QR/NFC Anda.</p>
          </div>
        )}

        {activeTab === 'permissions' && (
          <div className="glass-card rounded-[2.5rem] p-8 text-center min-h-[400px] flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Manajemen Izin</h3>
            <p className="text-slate-500">Fitur ini memungkinkan Anda untuk mencabut akses instansi tertentu.</p>
          </div>
        )}
      </div>
    </div>
  );
};
