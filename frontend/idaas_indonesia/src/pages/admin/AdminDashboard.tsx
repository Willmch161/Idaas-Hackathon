import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export const AdminDashboard = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'institutions' | 'activity' | 'blockchain' | 'security'>('institutions');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const fetchInstitutions = async () => {
    try {
      const res = await api.get('/admin/institutions');
      setInstitutions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === 'institutions') {
      fetchInstitutions();
    }
  }, [activeTab]);

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await api.put(`/admin/institutions/${id}/status`, { status });
      fetchInstitutions();
    } catch (err) {
      alert('Gagal mengubah status');
    }
  };

  return (
    <div className="flex flex-col flex-1 relative z-10 w-full max-w-6xl mx-auto">
      {/* Header Profile */}
      <div className="flex items-center justify-between mb-8 px-2">
        <div>
          <p className="text-sm text-slate-500 font-medium tracking-wide uppercase">Portal Admin</p>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Super Admin: {user?.username || 'Admin'}</h1>
        </div>
        <button onClick={handleLogout} className="w-12 h-12 rounded-2xl glass-panel flex items-center justify-center text-slate-500 hover:text-red-500 hover:border-red-200 hover:bg-white transition-all shadow-sm">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {[
          { id: 'institutions', label: 'Kelola Instansi', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m3-4h1m-1 4h1m-5 8h5' },
          { id: 'activity', label: 'Log Aktivitas', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
          { id: 'blockchain', label: 'Log Blockchain', icon: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' },
          { id: 'security', label: 'Pantau Keamanan', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id 
              ? 'bg-slate-800 text-white shadow-lg shadow-slate-800/20' 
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

      <div className="glass-card rounded-[2.5rem] p-8 min-h-[500px]">
        {activeTab === 'institutions' && (
          <div>
            <h2 className="text-2xl font-black text-slate-800 mb-6">Kelola Pendaftaran Instansi</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-4 px-4 font-bold text-slate-500 uppercase text-xs tracking-wider">Nama Instansi</th>
                    <th className="py-4 px-4 font-bold text-slate-500 uppercase text-xs tracking-wider">Kategori</th>
                    <th className="py-4 px-4 font-bold text-slate-500 uppercase text-xs tracking-wider">Email</th>
                    <th className="py-4 px-4 font-bold text-slate-500 uppercase text-xs tracking-wider">Status</th>
                    <th className="py-4 px-4 font-bold text-slate-500 uppercase text-xs tracking-wider text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {institutions.map(inst => (
                    <tr key={inst.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-4 font-bold text-slate-800">{inst.institution_name}</td>
                      <td className="py-4 px-4 text-slate-600 capitalize">{inst.category || '-'}</td>
                      <td className="py-4 px-4 text-slate-600">{inst.email}</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                          inst.status === 'approved' ? 'bg-green-100 text-green-700' :
                          inst.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {inst.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        {inst.status === 'pending' && (
                          <div className="flex justify-end gap-2">
                            <button onClick={() => updateStatus(inst.id, 'approved')} className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-sm font-bold shadow-sm transition-colors">Terima</button>
                            <button onClick={() => updateStatus(inst.id, 'rejected')} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-bold shadow-sm transition-colors">Tolak</button>
                          </div>
                        )}
                        {inst.status === 'approved' && (
                          <button onClick={() => updateStatus(inst.id, 'rejected')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-sm font-bold transition-colors">Cabut Izin</button>
                        )}
                        {inst.status === 'rejected' && (
                          <button onClick={() => updateStatus(inst.id, 'approved')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-sm font-bold transition-colors">Pulihkan</button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {institutions.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-500 font-medium">Belum ada instansi yang mendaftar.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="bg-white/80 backdrop-blur-xl border border-white rounded-[2rem] p-8 shadow-2xl shadow-blue-500/5">
            <h3 className="text-xl font-bold text-slate-800 mb-6">Log Aktivitas Sistem</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase">Waktu</th>
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase">Pengguna</th>
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase">Tindakan</th>
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 text-sm text-slate-600">Baru Saja</td>
                    <td className="py-4 px-4 font-semibold text-slate-800">Admin</td>
                    <td className="py-4 px-4 text-sm text-slate-600">Mengubah konfigurasi keamanan server</td>
                    <td className="py-4 px-4"><span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Berhasil</span></td>
                  </tr>
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 text-sm text-slate-600">2 Menit Lalu</td>
                    <td className="py-4 px-4 font-semibold text-slate-800">System</td>
                    <td className="py-4 px-4 text-sm text-slate-600">Pemindaian KTP (OCR) atas nama Budi</td>
                    <td className="py-4 px-4"><span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Berhasil</span></td>
                  </tr>
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 text-sm text-slate-600">15 Menit Lalu</td>
                    <td className="py-4 px-4 font-semibold text-slate-800">Instansi Bank Mandiri</td>
                    <td className="py-4 px-4 text-sm text-slate-600">Meminta verifikasi data nasabah (API)</td>
                    <td className="py-4 px-4"><span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">Diproses</span></td>
                  </tr>
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 text-sm text-slate-600">1 Jam Lalu</td>
                    <td className="py-4 px-4 font-semibold text-slate-800">103.111.45.2</td>
                    <td className="py-4 px-4 text-sm text-slate-600">Percobaan login gagal (Kredensial Salah)</td>
                    <td className="py-4 px-4"><span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">Ditolak</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'blockchain' && (
          <div className="bg-white/80 backdrop-blur-xl border border-white rounded-[2rem] p-8 shadow-2xl shadow-purple-500/5">
            <h3 className="text-xl font-bold text-slate-800 mb-6">Log Jaringan Blockchain <span className="ml-2 text-xs font-semibold px-2 py-1 bg-purple-100 text-purple-600 rounded-full">Simulasi</span></h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase">Block Hash</th>
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase">Jenis Kontrak Pintar</th>
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase">Validasi Silang</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-mono text-xs text-purple-600">0x8f9b...a12c</td>
                    <td className="py-4 px-4 text-sm font-medium text-slate-800">Verifikasi Wajah Baru (Selfie)</td>
                    <td className="py-4 px-4"><span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">12/12 Node Valid</span></td>
                  </tr>
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-mono text-xs text-purple-600">0x3a12...99bc</td>
                    <td className="py-4 px-4 text-sm font-medium text-slate-800">Pendaftaran Instansi (Bank)</td>
                    <td className="py-4 px-4"><span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">10/12 Node Valid</span></td>
                  </tr>
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-mono text-xs text-purple-600">0x44bd...10ff</td>
                    <td className="py-4 px-4 text-sm font-medium text-slate-800">Ekstraksi NIK dari NFC e-KTP</td>
                    <td className="py-4 px-4"><span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">12/12 Node Valid</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="glass-card rounded-[2rem] p-6 text-center border-t-4 border-t-green-500">
              <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Uptime Server</div>
              <div className="text-4xl font-black text-slate-800">99.9%</div>
              <div className="text-sm text-green-600 mt-2 font-medium">Sistem berjalan optimal</div>
            </div>
            
            <div className="glass-card rounded-[2rem] p-6 text-center border-t-4 border-t-blue-500">
              <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Enkripsi Data</div>
              <div className="text-4xl font-black text-slate-800">AES-256</div>
              <div className="text-sm text-blue-600 mt-2 font-medium">Data KTP terproteksi</div>
            </div>

            <div className="glass-card rounded-[2rem] p-6 text-center border-t-4 border-t-red-500">
              <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Ancaman Diblokir</div>
              <div className="text-4xl font-black text-slate-800">1,240</div>
              <div className="text-sm text-red-600 mt-2 font-medium">DDoS & Brute Force digagalkan</div>
            </div>

            <div className="md:col-span-2 lg:col-span-3 glass-card rounded-[2rem] p-8 mt-4">
              <h3 className="text-xl font-bold text-slate-800 mb-6">Status Sistem Keamanan Terkini</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm font-bold text-slate-600 mb-1">
                    <span>Firewall (WAF)</span>
                    <span className="text-green-500">Aktif</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2"><div className="bg-green-500 h-2 rounded-full w-full"></div></div>
                </div>
                <div>
                  <div className="flex justify-between text-sm font-bold text-slate-600 mb-1">
                    <span>Rate Limiter (Anti-Spam)</span>
                    <span className="text-green-500">Aktif</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2"><div className="bg-green-500 h-2 rounded-full w-[90%]"></div></div>
                </div>
                <div>
                  <div className="flex justify-between text-sm font-bold text-slate-600 mb-1">
                    <span>Deteksi Anomali AI</span>
                    <span className="text-blue-500">Pemindaian Rutin...</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full w-[45%]"></div></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
