import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuthStore } from '../../store/authStore';
import { useNFC } from '../../hooks/useNFC';
import { useOCR } from '../../hooks/useOCR';
import { useFaceAuth } from '../../hooks/useFaceAuth';

export const CitizenAuth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [authMethod, setAuthMethod] = useState<'form' | 'nfc' | 'ocr'>('form');
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullname, setFullname] = useState('');
  const [nik, setNik] = useState('');
  
  // Verification State
  const [scannedNfcUid, setScannedNfcUid] = useState('');
  const [ocrStep, setOcrStep] = useState<1 | 2>(1); // 1: KTP, 2: Selfie
  const [ktpImageElement, setKtpImageElement] = useState<HTMLImageElement | null>(null);
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  
  const navigate = useNavigate();
  const login = useAuthStore((state: any) => state.login);
  const { isSupported, isScanning, startScan, error: nfcError } = useNFC();
  const { processImage, isProcessing, ocrError } = useOCR();
  const { loadModels, compareFaces, isModelsLoaded, isProcessingFace, faceError } = useFaceAuth();

  // Load face models when OCR tab is selected
  useEffect(() => {
    if (authMethod === 'ocr' && !isLogin) {
      loadModels();
    }
  }, [authMethod, isLogin, loadModels]);

  const handleSubmit = async (e?: React.FormEvent, directNfcUid?: string) => {
    if (e) e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const endpoint = `/auth/citizen/${isLogin ? 'login' : 'register'}`;
      let payload: any = {};
      
      const finalNfcUid = directNfcUid || scannedNfcUid;

      if (authMethod === 'nfc' && finalNfcUid) {
        payload = isLogin ? { nfc_uid: finalNfcUid } : { fullname, nik, email, password, uid_ktp: finalNfcUid };
      } else {
        payload = isLogin ? { email, password } : { fullname, nik, email, password, uid_ktp: finalNfcUid || undefined };
      }

      const res = await api.post(endpoint, payload);
      
      if (isLogin) {
        login(res.data.token, res.data.user, 'citizen');
        navigate('/citizen/dashboard');
      } else {
        setIsLogin(true);
        setAuthMethod('form');
        setSuccessMsg('Registrasi berhasil! Silakan login menggunakan email & password.');
        // Reset form
        setFullname(''); setNik(''); setEmail(''); setPassword(''); setScannedNfcUid('');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Terjadi kesalahan pada server');
    } finally {
      setLoading(false);
    }
  };

  const handleNFCScan = async () => {
    try {
      await startScan((serialNumber) => {
        if (isLogin) {
          setSuccessMsg(`KTP terdeteksi: ${serialNumber}. Memproses login...`);
          setLoading(true);
          api.post('/auth/citizen/login', { nfc_uid: serialNumber })
            .then(res => {
              login(res.data.token, res.data.user, 'citizen');
              navigate('/citizen/dashboard');
            })
            .catch(err => {
              setError(err.response?.data?.error || 'Gagal login dengan NFC. Pastikan Anda sudah mendaftar.');
            })
            .finally(() => setLoading(false));
        } else {
          setScannedNfcUid(serialNumber);
          setSuccessMsg(`KTP terdeteksi: ${serialNumber}. Silakan lengkapi form dan klik Daftar.`);
          setAuthMethod('form'); // Beralih ke form agar user bisa isi data
        }
      });
    } catch (err: any) {
      setError(err.message || 'Gagal membaca KTP');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      const img = new Image();
      img.onload = () => {
         img.width = img.naturalWidth || img.width;
         img.height = img.naturalHeight || img.height;
         setKtpImageElement(img);
      };
      img.src = URL.createObjectURL(file);

      processImage(file, (scannedNik, scannedNama) => {
        if (isLogin) {
          if (scannedNik) {
             setNik(scannedNik);
             setSuccessMsg(`NIK Terbaca: ${scannedNik}. Silakan ambil foto Selfie untuk verifikasi wajah.`);
             setOcrStep(2); // Wajib Selfie sebelum login
          } else {
             setError('Gagal membaca NIK dari KTP. Pastikan gambar jelas.');
          }
        } else {
          if(scannedNik) setNik(scannedNik);
          if(scannedNama) setFullname(scannedNama);
          setSuccessMsg(`Data KTP berhasil diekstrak! Silakan ambil foto Selfie untuk verifikasi wajah.`);
          setOcrStep(2); // Pindah ke langkah Selfie
        }
      });
    }
  };

  const handleSelfieUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && ktpImageElement) {
      const file = e.target.files[0];
      
      const selfieImg = new Image();
      selfieImg.onload = async () => {
         selfieImg.width = selfieImg.naturalWidth || selfieImg.width;
         selfieImg.height = selfieImg.naturalHeight || selfieImg.height;
         const result = await compareFaces(ktpImageElement, selfieImg);
         if (result) {
            if (result.isMatch) {
               if (isLogin) {
                  setSuccessMsg(`Verifikasi wajah SUKSES (${result.matchPercentage.toFixed(0)}%). Memproses login...`);
                  setLoading(true);
                  api.post('/auth/citizen/login', { nik })
                   .then(res => {
                     login(res.data.token, res.data.user, 'citizen');
                     navigate('/citizen/dashboard');
                   })
                   .catch(err => {
                     setError(err.response?.data?.error || 'Gagal login. NIK tidak terdaftar.');
                     setOcrStep(1); // Kembali minta KTP
                   })
                   .finally(() => setLoading(false));
               } else {
                  setSuccessMsg(`Verifikasi wajah SUKSES (${result.matchPercentage.toFixed(0)}% cocok). Silakan lengkapi form untuk mendaftar.`);
                  setAuthMethod('form'); // Kembali ke form
                  setOcrStep(1); // Reset
               }
            } else {
               setError(`Verifikasi wajah GAGAL. Wajah tidak cocok dengan KTP (${result.matchPercentage.toFixed(0)}%). Silakan coba lagi.`);
            }
         }
      };
      selfieImg.src = URL.createObjectURL(file);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 relative z-10">
      <div className="glass-card rounded-[2.5rem] p-10 w-full max-w-md relative overflow-hidden">
        
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-400/20 blur-3xl rounded-full -z-10"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-400/20 blur-3xl rounded-full -z-10"></div>

        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-blue-500/30">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
        </div>

        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          {isLogin ? 'Masuk Portal Warga' : 'Daftar Portal Warga'}
        </h2>
        <p className="text-slate-500 mb-6 text-sm">
          {isLogin ? 'Masuk menggunakan Email atau NFC e-KTP' : 'Daftar secara manual atau tap e-KTP'}
        </p>

        {/* Tab Method */}
        <div className="flex gap-2 p-1.5 bg-white/40 backdrop-blur-md rounded-2xl mb-8 relative z-10 shadow-inner">
          <button 
            onClick={() => setAuthMethod('form')}
            className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all duration-300 ${authMethod === 'form' ? 'bg-white text-blue-600 shadow-md scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-white/30 scale-95'}`}
          >
            Form
          </button>
          <button 
            onClick={() => setAuthMethod('nfc')}
            className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-1 ${authMethod === 'nfc' ? 'bg-white text-blue-600 shadow-md scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-white/30 scale-95'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
            NFC
          </button>
          <button 
            onClick={() => { setAuthMethod('ocr'); setOcrStep(1); }}
            className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-1 ${authMethod === 'ocr' ? 'bg-white text-blue-600 shadow-md scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-white/30 scale-95'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            OCR
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 border border-red-100 p-3 rounded-lg mb-6 text-sm font-medium">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="bg-green-50 text-green-600 border border-green-100 p-3 rounded-lg mb-6 text-sm font-medium">
            {successMsg}
          </div>
        )}

        {authMethod === 'form' ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                {scannedNfcUid && (
                  <div>
                    <label className="block text-sm font-medium text-indigo-700 mb-1">NFC UID (Tersambung)</label>
                    <input type="text" disabled value={scannedNfcUid} className="w-full px-4 py-3 bg-indigo-50 border border-indigo-200 rounded-xl text-indigo-600 font-mono text-sm outline-none" />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                  <input type="text" required value={fullname} onChange={e => setFullname(e.target.value)} className="w-full px-4 py-3 bg-white/60 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="Sesuai KTP" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">NIK</label>
                  <input type="text" required value={nik} onChange={e => setNik(e.target.value)} className="w-full px-4 py-3 bg-white/60 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="16 Digit NIK" />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 bg-white/60 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="email@contoh.com" />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 bg-white/60 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="••••••••" />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className={`w-full py-4 rounded-xl font-bold text-white transition-all mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/20 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {loading ? 'Memproses...' : (isLogin ? 'Masuk' : 'Daftar')}
            </button>
          </form>
        ) : authMethod === 'nfc' ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            {!isSupported ? (
              <div className="text-red-500 bg-red-50 p-4 rounded-2xl border border-red-100">
                <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                <p className="font-bold">NFC Tidak Didukung</p>
                <p className="text-sm mt-1">Perangkat atau browser Anda tidak mendukung Web NFC. Silakan gunakan opsi Formulir.</p>
              </div>
            ) : (
              <>
                {nfcError && <p className="text-red-500 text-sm mb-4">{nfcError}</p>}
                <div className={`relative w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-all duration-500 ${isScanning ? 'bg-blue-100 animate-pulse' : 'bg-slate-100'}`}>
                  {isScanning && <div className="absolute inset-0 border-4 border-blue-500 rounded-full animate-ping opacity-20"></div>}
                  <svg className={`w-10 h-10 ${isScanning ? 'text-blue-600' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                </div>
                
                <h3 className="font-bold text-slate-800 mb-2">{isScanning ? 'Membaca KTP...' : 'Siap Membaca KTP'}</h3>
                <p className="text-sm text-slate-500 mb-8 max-w-[250px]">
                  {isScanning ? 'Tempelkan e-KTP Anda di bagian belakang smartphone Anda (di dekat sensor NFC).' : 'Klik tombol di bawah lalu tempelkan e-KTP Anda.'}
                </p>

                <button 
                  onClick={handleNFCScan}
                  className={`px-8 py-3 rounded-full font-bold shadow-lg transition-all ${
                    isScanning 
                      ? 'bg-blue-100 text-blue-600 shadow-blue-500/20' 
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20'
                  }`}
                >
                  {isScanning ? 'Memindai...' : 'Mulai Scan NFC'}
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className={`relative w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-all duration-500 ${(isProcessing || isProcessingFace) ? 'bg-blue-100 animate-pulse' : 'bg-slate-100'}`}>
              {(isProcessing || isProcessingFace) && <div className="absolute inset-0 border-4 border-blue-500 rounded-full animate-ping opacity-20"></div>}
              
              {ocrStep === 1 ? (
                <svg className={`w-10 h-10 ${(isProcessing || isProcessingFace) ? 'text-blue-600' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              ) : (
                <svg className={`w-10 h-10 ${(isProcessing || isProcessingFace) ? 'text-blue-600' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              )}
            </div>
            
            <h3 className="font-bold text-slate-800 mb-2">
              {(isProcessing || isProcessingFace) 
                ? (ocrStep === 1 ? 'Menganalisis KTP...' : 'Memverifikasi Wajah...') 
                : (ocrStep === 1 ? 'Tahap 1: Foto KTP' : 'Tahap 2: Foto Selfie')}
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              {(isProcessing || isProcessingFace) 
                ? 'Mohon tunggu sebentar, AI sedang memproses gambar Anda.' 
                : (ocrStep === 1 ? 'Ambil foto fisik e-KTP Anda dengan jelas.' : 'Ambil foto wajah Anda (Selfie) untuk dicocokkan dengan KTP.')}
            </p>

            {(ocrError || faceError) && <p className="text-red-500 text-sm mb-4">{ocrError || faceError}</p>}

            {!isModelsLoaded && !isLogin ? (
               <p className="text-amber-600 text-sm mb-4 bg-amber-50 p-2 rounded-lg">Mengunduh model Face AI (sekitar 5MB)...</p>
            ) : (
              <label className={`px-8 py-3 rounded-full font-bold shadow-lg transition-all cursor-pointer ${(isProcessing || isProcessingFace) ? 'bg-slate-300 text-slate-500 pointer-events-none' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20'}`}>
                {(isProcessing || isProcessingFace) ? 'Memproses...' : 'Buka Kamera'}
                <input 
                  type="file" 
                  accept="image/*" 
                  capture={ocrStep === 1 ? "environment" : "user"} 
                  className="absolute opacity-0 w-0 h-0" 
                  onChange={ocrStep === 1 ? handleImageUpload : handleSelfieUpload} 
                  disabled={isProcessing || isProcessingFace} 
                />
              </label>
            )}
          </div>
        )}

        <p className="mt-8 text-center text-sm text-slate-500">
          {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); setSuccessMsg(''); }}
            className="font-bold hover:underline text-blue-600"
          >
            {isLogin ? 'Daftar Sekarang' : 'Masuk di sini'}
          </button>
        </p>

      </div>
    </div>
  );
};

