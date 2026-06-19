import { useState, useCallback } from 'react';
import Tesseract from 'tesseract.js';

export const useOCR = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);

  const processImage = useCallback(async (imageFile: File | string, onRead: (nik: string, nama: string) => void) => {
    setIsProcessing(true);
    setOcrError(null);

    try {
      // 1. Preprocess Image (Resize, Grayscale, Contrast) untuk akurasi Tesseract
      const getProcessedImage = (): Promise<string> => {
        return new Promise((resolve, reject) => {
          if (typeof imageFile === 'string') return resolve(imageFile);
          const img = new Image();
          img.src = URL.createObjectURL(imageFile);
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) return resolve(img.src);

            const MAX_DIM = 1200;
            let { width, height } = img;
            if (width > height && width > MAX_DIM) { height *= MAX_DIM / width; width = MAX_DIM; }
            else if (height > MAX_DIM) { width *= MAX_DIM / height; height = MAX_DIM; }

            canvas.width = width; canvas.height = height;
            // Maksimalkan OCR dengan binarization semu (High Contrast & Brightness)
            ctx.filter = 'grayscale(100%) contrast(250%) brightness(120%)';
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.9));
          };
          img.onerror = () => reject(new Error('Gagal memuat gambar'));
        });
      };

      const processedImageSrc = await getProcessedImage();

      const result = await Tesseract.recognize(
        processedImageSrc,
        'ind', // Indonesian language model for better KTP recognition
        {
          logger: m => console.log(m) // You can track progress here
        }
      );

      const text = result.data.text;
      
      // Fungsi bantuan untuk koreksi OCR NIK
      const correctNIK = (raw: string) => {
        let corrected = raw.toUpperCase()
          .replace(/[OODQ]/g, '0')
          .replace(/[IL]/g, '1')
          .replace(/B/g, '8')
          .replace(/S/g, '5')
          .replace(/G/g, '6')
          .replace(/Z/g, '2')
          .replace(/A/g, '4')
          .replace(/T/g, '7')
          .replace(/[^0-9]/g, ''); // Hapus semua selain angka
        return corrected;
      };

      // Cari string yang panjangnya kira-kira 16 karakter yang didominasi angka
      const words = text.split(/\s+/);
      let nik = '';
      for (const word of words) {
        const corrected = correctNIK(word);
        if (corrected.length === 16) {
          nik = corrected;
          break;
        }
      }
      
      // Jika NIK belum ketemu, coba cari pola di seluruh teks yang sudah di-strip spasi
      if (!nik) {
         const stripped = correctNIK(text.replace(/\s+/g, ''));
         const match = stripped.match(/\d{16}/);
         if (match) nik = match[0];
      }

      // Mencari Nama
      let nama = '';
      const lines = text.split('\n');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].toLowerCase();
        if (line.includes('nama')) {
          const possibleName = lines[i].replace(/nama/i, '').replace(/[:;-]/g, '').trim();
          if (possibleName.length > 2) {
            nama = possibleName;
          } else if (i + 1 < lines.length) {
            nama = lines[i+1].replace(/[:;-]/g, '').trim();
          }
          break;
        }
      }
      
      // Hapus karakter aneh dari nama
      nama = nama.replace(/[^a-zA-Z\s.,']/g, '').trim();

      onRead(nik, nama);
    } catch (err: any) {
      setOcrError(`Gagal memproses gambar: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return { processImage, isProcessing, ocrError };
};
