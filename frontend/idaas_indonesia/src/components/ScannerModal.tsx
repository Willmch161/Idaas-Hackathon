import React, { useState } from 'react';
import { useNFC } from '../hooks/useNFC';
import { useOCR } from '../hooks/useOCR';

interface ScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (data: string, method: 'nfc' | 'qr' | 'ocr') => void;
}

export const ScannerModal: React.FC<ScannerModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [method, setMethod] = useState<'nfc' | 'qr' | 'ocr'>('nfc');
  const { startScan, isScanning, error, isSupported } = useNFC();
  const { processImage, isProcessing, ocrError } = useOCR();

  if (!isOpen) return null;

  const handleNFCScan = () => {
    startScan((uid: string) => {
      onSuccess(uid, 'nfc');
      onClose();
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImage(e.target.files[0], (scannedNik) => {
        // Karena ini scanner instansi, kita mem-pass NIK sebagai data otentikasi simulasi
        if (scannedNik) {
          onSuccess(scannedNik, 'ocr');
          onClose();
        } else {
          alert("Gagal menemukan NIK yang valid pada gambar KTP ini.");
        }
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white/80 backdrop-blur-2xl rounded-3xl p-6 shadow-2xl border border-white/50 relative overflow-hidden">
        
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>

        <h2 className="text-2xl font-black text-slate-800 mb-6">Verifikasi Identitas</h2>

        <div className="flex bg-slate-100/50 p-1 rounded-xl mb-6">
          <button 
            onClick={() => setMethod('nfc')}
            className={`flex-1 py-2 font-bold text-xs rounded-lg transition-all ${method === 'nfc' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            NFC KTP
          </button>
          <button 
            onClick={() => setMethod('qr')}
            className={`flex-1 py-2 font-bold text-xs rounded-lg transition-all ${method === 'qr' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            QR Code
          </button>
          <button 
            onClick={() => setMethod('ocr')}
            className={`flex-1 py-2 font-bold text-xs rounded-lg transition-all ${method === 'ocr' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Kamera OCR
          </button>
        </div>

        {method === 'nfc' ? (
          <div className="flex flex-col items-center py-4">
            {!isSupported && (
              <div className="w-full bg-amber-50 text-amber-700 p-3 rounded-lg text-sm mb-4 border border-amber-200">
                Perangkat ini tidak mendukung Web NFC. Gunakan QR / OCR.
              </div>
            )}
            
            {error && (
              <div className="w-full bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-200">
                {error}
              </div>
            )}

            <div className={`w-32 h-32 rounded-full mb-6 flex items-center justify-center transition-all duration-500 ${isScanning ? 'bg-indigo-100 shadow-[0_0_0_15px_rgba(79,70,229,0.2)] animate-pulse' : 'bg-slate-100'}`}>
              <svg className={`w-14 h-14 ${isScanning ? 'text-indigo-600' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
            </div>

            <button 
              onClick={handleNFCScan}
              disabled={!isSupported || isScanning}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all disabled:opacity-50"
            >
              {isScanning ? 'Menunggu Tap e-KTP...' : 'Mulai Scan NFC'}
            </button>
            <p className="text-sm text-slate-500 mt-4 text-center">Tempelkan e-KTP fisik pada bagian belakang HP untuk membaca data</p>
          </div>
        ) : method === 'ocr' ? (
          <div className="flex flex-col items-center py-4 text-center">
             <div className={`relative w-28 h-28 rounded-full flex items-center justify-center mb-6 transition-all duration-500 ${isProcessing ? 'bg-indigo-100 animate-pulse shadow-[0_0_0_15px_rgba(79,70,229,0.2)]' : 'bg-slate-100'}`}>
              {isProcessing && <div className="absolute inset-0 border-4 border-indigo-500 rounded-full animate-ping opacity-20"></div>}
              <svg className={`w-12 h-12 ${isProcessing ? 'text-indigo-600' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            </div>
            
            <h3 className="font-bold text-slate-800 mb-2">{isProcessing ? 'Mengekstrak NIK KTP...' : 'Kamera / Foto KTP'}</h3>
            <p className="text-sm text-slate-500 mb-6">
              {isProcessing ? 'Mohon tunggu, sistem sedang membaca teks pada KTP...' : 'Ambil foto KTP warga untuk memverifikasi NIK secara otomatis.'}
            </p>

            {ocrError && <p className="text-red-500 text-sm mb-4">{ocrError}</p>}

            <label className={`w-full py-3 rounded-xl font-bold shadow-sm transition-all cursor-pointer inline-block ${isProcessing ? 'bg-slate-300 text-slate-500 pointer-events-none' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
              {isProcessing ? 'Memproses Gambar...' : 'Jepret / Unggah Foto KTP'}
              <input type="file" accept="image/*" capture="environment" className="absolute opacity-0 w-0 h-0" onChange={handleImageUpload} disabled={isProcessing} />
            </label>
          </div>
        ) : (
          <div className="flex flex-col items-center py-4">
            <div className="w-48 h-48 bg-slate-100 rounded-2xl mb-6 flex flex-col items-center justify-center border-2 border-dashed border-slate-300">
              <svg className="w-12 h-12 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"></path></svg>
              <p className="text-sm text-slate-500 font-medium">Kamera Scanner</p>
              <p className="text-xs text-slate-400">(Simulasi)</p>
            </div>
            <button 
              onClick={() => { onSuccess('dummy-qr-token', 'qr'); onClose(); }}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all"
            >
              Simulasi Sukses QR
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
