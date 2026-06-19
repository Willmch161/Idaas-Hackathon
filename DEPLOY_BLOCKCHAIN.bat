@echo off
echo ==================================================
echo  Deploy Smart Contract IDaaS ke Jaringan Sepolia
echo ==================================================
echo.
echo Pastikan kamu sudah:
echo 1. Membuat akun di Infura/Alchemy dan mendapatkan RPC URL.
echo 2. Menyalin Private Key dari MetaMask.
echo 3. Memasukkan keduanya ke dalam file blockchain\.env
echo.
echo Jika sudah, tekan tombol apapun untuk mulai deploy...
pause

cd blockchain
echo.
echo [1/2] Sedang mengkompilasi (merakit) kode Smart Contract...
call npx hardhat compile

echo.
echo [2/2] Sedang mengunggah (Deploy) ke jaringan Sepolia...
echo Tunggu sekitar 15-30 detik...
call npx hardhat run scripts/deploy.ts --network sepolia

echo.
echo ==================================================
echo Selesai!
echo Jika sukses, copy "Contract Address" di atas (dimulai dari 0x...)
echo dan paste ke dalam file backend\.env di bagian CONTRACT_ADDRESS
echo ==================================================
pause
