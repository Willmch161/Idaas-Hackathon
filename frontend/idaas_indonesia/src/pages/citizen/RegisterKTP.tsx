import { useState } from 'react';
import { useNFC } from '../../hooks/useNFC';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export const RegisterKTP = () => {
  const { startScan, isScanning, error, isSupported } = useNFC();
  const navigate = useNavigate();
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleScan = () => {
    startScan(async (uid) => {
      setLoading(true);
      try {
        await api.post('/citizen/register-ktp', { uid_ktp: uid });
        setSuccess(`Berhasil! KTP dengan UID ${uid} telah dihubungkan ke akun Anda.`);
        setTimeout(() => navigate('/citizen/qr'), 3000);
      } catch (err: any) {
        console.error(err);
        setSuccess('');
      } finally {
        setLoading(false);
      }
    });
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 relative z-10">
      <div className="w-full max-w-md glass-card rounded-[2.5rem] p-10 relative overflow-hidden">
        <div className="absolute top-[-20%] right-[-20%] w-[50%] h-[50%] bg-blue-400/20 blur-[60px] rounded-full"></div>
        
        <h1 className="text-3xl font-black text-slate-800 mb-2 relative z-10">Hubungkan e-KTP</h1>
        <p className="text-slate-600 font-medium mb-8 relative z-10">Tap e-KTP fisik Anda ke belakang HP untuk menghubungkan identitas.</p>

        {!isSupported && (
          <div className="bg-amber-50 border border-amber-200 text-amber-700 p-4 rounded-xl text-sm font-medium mb-6 relative z-10">
            Perangkat/Browser ini tidak mendukung Web NFC. Gunakan Chrome di Android.
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm font-medium mb-6 relative z-10">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-xl text-sm font-medium mb-6 relative z-10">
            {success}
          </div>
        )}

        <div className="flex flex-col items-center relative z-10">
          <div className={`w-32 h-32 rounded-full mb-8 flex items-center justify-center transition-all duration-500 ${isScanning ? 'bg-blue-100 shadow-[0_0_0_15px_rgba(59,130,246,0.2)] animate-pulse' : 'bg-slate-100'}`}>
            <svg className={`w-16 h-16 ${isScanning ? 'text-blue-600' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
          </div>

          <button 
            onClick={handleScan}
            disabled={!isSupported || isScanning || loading}
            className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all duration-300 ${isScanning ? 'bg-blue-400 cursor-wait' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-600/30'} disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {loading ? 'Menyimpan...' : isScanning ? 'Menunggu Tap e-KTP...' : 'Mulai Scan NFC'}
          </button>
          
          <button 
            onClick={() => navigate('/citizen/qr')}
            className="mt-4 text-slate-500 font-medium hover:text-slate-800 text-sm"
          >
            Lewati untuk sekarang
          </button>
        </div>
      </div>
    </div>
  );
};
