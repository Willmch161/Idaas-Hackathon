@echo off
echo ==================================================
echo  Menyalakan Layanan IDaaS Indonesia...
echo ==================================================
echo.

echo [1/3] Menyalakan AI Service...
start "IDaaS - AI Service" cmd /k "cd ai-service && venv\Scripts\activate.bat && uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo [2/3] Menyalakan Backend...
start "IDaaS - Backend" cmd /k "cd backend && npm run dev"

echo.
echo Semua layanan sedang dinyalakan!
echo - Web App ^& API: http://localhost:3001
echo - AI Service:  http://localhost:8000/docs
echo.
echo Biarkan ketiga jendela terminal hitam tersebut tetap terbuka selama kamu mencoba aplikasinya.
pause
