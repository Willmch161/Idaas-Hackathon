import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import { ScannerModal } from '../../components/ScannerModal';
import api from '../../api/axios';

export const InstitutionDashboard = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'projects' | 'scanner' | 'results' | 'logs'>('scanner');
  
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [scanError, setScanError] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleScanSuccess = async (data: string, method: 'nfc' | 'qr' | 'ocr') => {
    try {
      setScanError('');
      // Dummy project ID for now (Instansi should select a project ideally)
      const projectId = '00000000-0000-0000-0000-000000000000';
      
      const endpoint = method === 'nfc' ? '/verify/nfc' : '/verify/qr';
      const payload = method === 'nfc' ? { uid_ktp: data, project_id: projectId } : { qr_token: data, project_id: projectId };
      
      const res = await api.post(endpoint, payload);
      setScanResult(res.data);
      setActiveTab('results'); // switch tab to results
      setIsScannerOpen(false);
    } catch (err: any) {
      setScanError(err.response?.data?.error || 'Gagal memverifikasi data.');
      setIsScannerOpen(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 relative z-10 w-full max-w-5xl mx-auto">
      
      <ScannerModal 
        isOpen={isScannerOpen} 
        onClose={() => setIsScannerOpen(false)} 
        onSuccess={handleScanSuccess} 
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-2">
        <div>
          <p className="text-sm text-slate-500 font-medium tracking-wide uppercase">Portal Instansi</p>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">{user?.name}</h1>
        </div>
        <button onClick={handleLogout} className="w-12 h-12 rounded-2xl glass-panel flex items-center justify-center text-slate-500 hover:text-red-500 hover:border-red-200 hover:bg-white transition-all shadow-sm">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
        </button>
      </div>

      {user?.status !== 'approved' && (
        <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl mb-8 flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          </div>
          <div>
            <h3 className="font-bold text-amber-800 text-lg">Status Instansi: {user?.status === 'pending' ? 'Menunggu Persetujuan Admin' : user?.status}</h3>
            <p className="text-amber-700 mt-1">Anda tidak dapat menggunakan alat pemindai sebelum disetujui oleh Super Admin. Harap bersabar.</p>
          </div>
        </div>
      )}

      {scanError && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl font-medium mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            {scanError}
          </div>
          <button onClick={() => setScanError('')} className="text-red-400 hover:text-red-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
      )}

      {/* Tabs Menu */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {[
          { id: 'projects', label: 'Kelola Proyek', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
          { id: 'scanner', label: 'Alat Pemindai', icon: 'M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z' },
          { id: 'results', label: 'Hasil Pindai', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
          { id: 'logs', label: 'Catatan Log', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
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

      <div className="glass-card rounded-[2.5rem] p-8 min-h-[400px]">
        
        {activeTab === 'projects' && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Kelola Proyek</h3>
            <p className="text-slate-500">Anda dapat membuat proyek layanan yang memerlukan verifikasi identitas di sini.</p>
          </div>
        )}

        {activeTab === 'scanner' && (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-[2rem] flex items-center justify-center mb-6 shadow-xl shadow-indigo-500/30">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"></path></svg>
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">Alat Pemindai</h3>
            <p className="text-slate-500 text-center max-w-sm mb-8 font-medium">Buka alat pemindai untuk membaca QR Code dari aplikasi warga atau men-scan NFC KTP mereka.</p>
            <button 
              onClick={() => setIsScannerOpen(true)}
              disabled={user?.status !== 'approved'}
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl font-bold transition-all shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:-translate-y-1"
            >
              Buka Scanner
            </button>
          </div>
        )}

        {activeTab === 'results' && (
          <div>
            <h2 className="text-2xl font-black text-slate-800 mb-6">Hasil Pindai Terakhir</h2>
            {scanResult ? (
              <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl">
                <div className="flex items-center gap-3 mb-6 border-b border-emerald-100 pb-4">
                  <div className="w-10 h-10 bg-emerald-500 text-white rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                  </div>
                  <div>
                    <h3 className="text-emerald-800 font-bold text-lg">Verifikasi Berhasil</h3>
                    <p className="text-emerald-600 text-sm">Data identitas cocok dan tervalidasi</p>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.entries(scanResult.data || {}).map(([key, value]) => (
                    <div key={key}>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">{key.replace('_', ' ')}</p>
                      <p className="font-semibold text-slate-800 text-lg">{String(value)}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">Belum ada hasil pindai. Silakan gunakan Alat Pemindai terlebih dahulu.</div>
            )}
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Catatan Log Verifikasi</h3>
            <p className="text-slate-500">Menampilkan histori semua warga yang pernah diverifikasi oleh instansi ini.</p>
          </div>
        )}

      </div>
    </div>
  );
};
