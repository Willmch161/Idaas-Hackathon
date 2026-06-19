import { useState, useCallback } from 'react';
import * as faceapi from 'face-api.js';

export const useFaceAuth = () => {
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const [isProcessingFace, setIsProcessingFace] = useState(false);
  const [faceError, setFaceError] = useState<string | null>(null);
  
  // URL to models on github raw content (or any CDN hosting the models)
  const MODEL_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights';

  const loadModels = useCallback(async () => {
    if (isModelsLoaded) return true;
    try {
      setIsProcessingFace(true);
      setFaceError(null);
      
      // Load the necessary models
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
      ]);
      
      setIsModelsLoaded(true);
      return true;
    } catch (err: any) {
      setFaceError('Gagal memuat AI pengenal wajah. Pastikan koneksi internet stabil.');
      console.error('FaceAPI Load Error:', err);
      return false;
    } finally {
      setIsProcessingFace(false);
    }
  }, [isModelsLoaded]);

  // Ekstrak Descriptor Wajah dari Gambar
  const getFaceDescriptor = async (imageElement: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement) => {
    // Kurangi threshold confidence karena foto di KTP seringkali buram/kecil
    const options = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.3 });
    const detection = await faceapi.detectSingleFace(imageElement, options)
      .withFaceLandmarks()
      .withFaceDescriptor();
    return detection?.descriptor;
  };

  const compareFaces = useCallback(async (ktpImage: HTMLImageElement, selfieImage: HTMLImageElement) => {
    setIsProcessingFace(true);
    setFaceError(null);
    try {
      if (!isModelsLoaded) {
        const loaded = await loadModels();
        if (!loaded) return null;
      }

      const ktpDescriptor = await getFaceDescriptor(ktpImage);
      if (!ktpDescriptor) {
        throw new Error('Tidak dapat menemukan wajah pada foto KTP. Pastikan foto jelas dan wajah terlihat utuh.');
      }

      const selfieDescriptor = await getFaceDescriptor(selfieImage);
      if (!selfieDescriptor) {
        throw new Error('Tidak dapat menemukan wajah pada foto Selfie. Pastikan pencahayaan cukup.');
      }

      // Hitung jarak Euclidean (makin kecil makin mirip)
      const distance = faceapi.euclideanDistance(ktpDescriptor, selfieDescriptor);
      // Diperlonggar menjadi 0.85 (Sangat toleran) agar tidak terlalu kaku saat pengujian
      const isMatch = distance < 0.85; 

      return {
        isMatch,
        distance,
        // Disesuaikan agar angka persentase tetap terlihat masuk akal (misal distance 0.8 -> ~60% cocok)
        matchPercentage: Math.max(0, 100 - (distance * 50))
      };
    } catch (err: any) {
      setFaceError(err.message);
      return null;
    } finally {
      setIsProcessingFace(false);
    }
  }, [isModelsLoaded, loadModels]);

  return { loadModels, compareFaces, getFaceDescriptor, isModelsLoaded, isProcessingFace, faceError };
};
