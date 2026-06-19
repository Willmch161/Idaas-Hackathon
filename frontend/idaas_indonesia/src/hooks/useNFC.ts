import { useState, useCallback } from 'react';

export const useNFC = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cek apakah browser mendukung Web NFC API
  const isSupported = 'NDEFReader' in window;

  const startScan = useCallback(async (onRead: (uid: string) => void) => {
    if (!isSupported) {
      setError('Web NFC tidak didukung. Gunakan Android Chrome via HTTPS.');
      return;
    }
    try {
      setIsScanning(true);
      setError(null);
      const reader = new (window as any).NDEFReader();
      await reader.scan();
      
      reader.addEventListener('reading', ({ serialNumber }: any) => {
        onRead(serialNumber); // Kirim UID ke callback
        setIsScanning(false);
      });
      
      reader.addEventListener('readingerror', () => {
        setError('KTP terdeteksi tapi UID diblokir (Format bukan NDEF). Silakan gunakan Kamera OCR.');
        setIsScanning(false);
      });
    } catch (err: any) {
      setError(`Gagal mulai scan: ${err.message}. Pastikan NFC aktif.`);
      setIsScanning(false);
    }
  }, [isSupported]);

  return { startScan, isScanning, error, isSupported };
};
