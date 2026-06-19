# ============================================
# IDaaS Indonesia - PostgreSQL Database Setup
# ============================================
# Jalankan script ini sebagai Administrator!
# Right-click PowerShell -> Run as Administrator
# Lalu jalankan: .\setup_database.ps1
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " IDaaS Indonesia - Database Setup" -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Fix pg_hba.conf untuk trust authentication sementara
Write-Host "[1/6] Mengubah pg_hba.conf ke trust authentication..." -ForegroundColor Yellow

$pg14Hba = "C:\Program Files\PostgreSQL\14\data\pg_hba.conf"
$pg18Hba = "C:\Program Files\PostgreSQL\18\data\pg_hba.conf"

# Backup dulu
if (Test-Path $pg14Hba) {
    Copy-Item $pg14Hba "$pg14Hba.backup" -Force
    (Get-Content $pg14Hba) -replace 'scram-sha-256','trust' | Set-Content $pg14Hba
    Write-Host "  -> pg_hba.conf PG14 diubah ke trust" -ForegroundColor Green
}
if (Test-Path $pg18Hba) {
    Copy-Item $pg18Hba "$pg18Hba.backup" -Force
    (Get-Content $pg18Hba) -replace 'scram-sha-256','trust' | Set-Content $pg18Hba
    Write-Host "  -> pg_hba.conf PG18 diubah ke trust" -ForegroundColor Green
}

# Step 2: Restart PostgreSQL services
Write-Host ""
Write-Host "[2/6] Restart PostgreSQL services..." -ForegroundColor Yellow

Restart-Service -Name "postgresql-x64-14" -Force -ErrorAction SilentlyContinue
Write-Host "  -> PostgreSQL 14 restarted" -ForegroundColor Green

Restart-Service -Name "postgresql-x64-18" -Force -ErrorAction SilentlyContinue
Write-Host "  -> PostgreSQL 18 restarted" -ForegroundColor Green

Start-Sleep -Seconds 3

# Step 3: Reset password untuk user postgres (PG14 on port 5432)
Write-Host ""
Write-Host "[3/6] Reset password user postgres..." -ForegroundColor Yellow

$psql14 = "C:\Program Files\PostgreSQL\14\bin\psql.exe"
$psql18 = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

# Gunakan psql yang tersedia
$psql = if (Test-Path $psql14) { $psql14 } else { $psql18 }

& $psql -U postgres -p 5432 -c "ALTER USER postgres WITH PASSWORD 'postgres';" 2>&1
Write-Host "  -> Password postgres direset ke 'postgres' (port 5432)" -ForegroundColor Green

# Step 4: Buat database idaas_db
Write-Host ""
Write-Host "[4/6] Membuat database idaas_db..." -ForegroundColor Yellow

$dbExists = & $psql -U postgres -p 5432 -tAc "SELECT 1 FROM pg_database WHERE datname='idaas_db';" 2>&1
if ($dbExists -eq "1") {
    Write-Host "  -> Database idaas_db sudah ada, skip..." -ForegroundColor Yellow
} else {
    & $psql -U postgres -p 5432 -c "CREATE DATABASE idaas_db;" 2>&1
    Write-Host "  -> Database idaas_db berhasil dibuat!" -ForegroundColor Green
}

# Step 5: Aktifkan ekstensi uuid-ossp
Write-Host ""
Write-Host "[5/6] Mengaktifkan ekstensi uuid-ossp..." -ForegroundColor Yellow

& $psql -U postgres -p 5432 -d idaas_db -c 'CREATE EXTENSION IF NOT EXISTS "uuid-ossp";' 2>&1
Write-Host "  -> Ekstensi uuid-ossp berhasil diaktifkan!" -ForegroundColor Green

# Step 6: Kembalikan pg_hba.conf ke scram-sha-256
Write-Host ""
Write-Host "[6/6] Mengembalikan pg_hba.conf ke scram-sha-256..." -ForegroundColor Yellow

if (Test-Path $pg14Hba) {
    (Get-Content $pg14Hba) -replace 'trust','scram-sha-256' | Set-Content $pg14Hba
    Write-Host "  -> pg_hba.conf PG14 dikembalikan ke scram-sha-256" -ForegroundColor Green
}
if (Test-Path $pg18Hba) {
    (Get-Content $pg18Hba) -replace 'trust','scram-sha-256' | Set-Content $pg18Hba
    Write-Host "  -> pg_hba.conf PG18 dikembalikan ke scram-sha-256" -ForegroundColor Green
}

# Restart lagi untuk apply perubahan
Restart-Service -Name "postgresql-x64-14" -Force -ErrorAction SilentlyContinue
Restart-Service -Name "postgresql-x64-18" -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 3

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host " Setup Selesai!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Detail koneksi:" -ForegroundColor Cyan
Write-Host "  Host     : localhost"
Write-Host "  Port     : 5432"
Write-Host "  Database : idaas_db"
Write-Host "  User     : postgres"
Write-Host "  Password : postgres"
Write-Host ""

# Verifikasi koneksi
Write-Host "Verifikasi koneksi..." -ForegroundColor Yellow
$env:PGPASSWORD = "postgres"
$result = & $psql -U postgres -p 5432 -d idaas_db -c "SELECT 'Koneksi berhasil!' AS status;" 2>&1
Write-Host $result -ForegroundColor Green

$extResult = & $psql -U postgres -p 5432 -d idaas_db -tAc "SELECT extname FROM pg_extension WHERE extname='uuid-ossp';" 2>&1
if ($extResult -match "uuid-ossp") {
    Write-Host "  -> Ekstensi uuid-ossp: AKTIF" -ForegroundColor Green
} else {
    Write-Host "  -> Ekstensi uuid-ossp: TIDAK DITEMUKAN" -ForegroundColor Red
}

Write-Host ""
Write-Host "Tekan Enter untuk keluar..." -ForegroundColor Gray
Read-Host
