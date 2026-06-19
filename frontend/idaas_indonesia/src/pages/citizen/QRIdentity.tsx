import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';

export const QRIdentity = () => {
  const [token, setToken] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [error, setError] = useState('');
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const refreshToken = async () => {
    try {
      const res = await api.get('/citizen/qr');
      setToken(res.data.token);
      setTimeLeft(60);
      setError('');
    } catch (err: any) {
      setError('Gagal memuat QR Code. Pastikan Anda sudah login.');
    }
  };

  useEffect(() => {
    refreshToken(); // Ambil token pertama saat komponen dimuat
    const refreshInterval = setInterval(refreshToken, 55000); // Refresh tiap 55 detik
    return () => clearInterval(refreshInterval); // Cleanup
  }, []);

  useEffect(() => {
    const countdown = setInterval(() => {
      setTimeLeft(t => t > 0 ? t - 1 : 0);
    }, 1000);
    return () => clearInterval(countdown);
  }, [token]);

  const isExpiring = timeLeft <= 10;

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 relative z-10">
      <div className="w-full max-w-sm">
        
        {/* Header Profile */}
        <div className="flex items-center justify-between mb-8 px-2">
          <div>
            <p className="text-sm text-slate-500 font-medium">Portal Warga</p>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">{user?.fullname || 'Pengguna'}</h1>
          </div>
          <button onClick={handleLogout} className="w-12 h-12 rounded-2xl glass-panel flex items-center justify-center text-slate-500 hover:text-red-500 hover:border-red-200 hover:bg-white transition-all shadow-sm">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
          </button>
        </div>

        {/* QR Card */}
        <div className="glass-card rounded-[2.5rem] shadow-2xl shadow-blue-900/10 p-8 relative overflow-hidden group">
          {/* Decorative background element */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-400/20 blur-3xl rounded-full"></div>
          
          <div className="text-center mb-8 relative z-10">
            <h2 className="text-xl font-black text-slate-800">QR Identitas</h2>
            <p className="text-sm text-slate-500 font-medium mt-1">Tunjukkan ke petugas Instansi</p>
          </div>
          
          <div className="flex justify-center mb-8 relative z-10">
            <div className="p-4 bg-white rounded-3xl shadow-lg border border-slate-100/50">
              {error ? (
                <div className="w-[200px] h-[200px] flex items-center justify-center bg-red-50 text-red-500 text-sm text-center rounded-xl p-4">
                  {error}
                </div>
              ) : token ? (
                <QRCodeSVG value={token} size={200} level="H" className="transition-opacity duration-300" />
              ) : (
                <div className="w-[200px] h-[200px] flex items-center justify-center bg-slate-50 rounded-xl">
                  <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </div>
            
            {/* Scanner line animation overlay */}
            {!error && token && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[200px] h-[200px] overflow-hidden rounded-xl pointer-events-none">
                <div className="w-full h-1 bg-blue-500/50 shadow-[0_0_10px_2px_rgba(59,130,246,0.5)] animate-[scan_3s_ease-in-out_infinite]"></div>
              </div>
            )}
          </div>
          
          <div className="bg-slate-50 rounded-2xl p-4 flex flex-col items-center border border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Berlaku selama
            </p>
            <div className="flex items-center gap-2">
              <svg className={`w-5 h-5 ${isExpiring ? 'text-red-500 animate-pulse' : 'text-blue-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <span className={`text-2xl font-black font-mono tracking-tight ${isExpiring ? 'text-red-600' : 'text-slate-800'}`}>
                {timeLeft}s
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full h-1.5 bg-slate-200 rounded-full mt-3 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ease-linear ${isExpiring ? 'bg-red-500' : 'bg-blue-500'}`}
                style={{ width: `${(timeLeft / 60) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6 flex items-center justify-center gap-1.5">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
          Dilindungi oleh Smart Consent & Blockchain
        </p>
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(-10px); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(210px); opacity: 0; }
        }
      `}</style>
    </div>
  );
};
