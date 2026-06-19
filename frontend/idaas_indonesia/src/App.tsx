import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import { AdminAuth } from './pages/admin/AdminAuth';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { CitizenAuth } from './pages/citizen/CitizenAuth';
import { CitizenDashboard } from './pages/citizen/CitizenDashboard';
import { InstitutionAuth } from './pages/institution/InstitutionAuth';
import { InstitutionDashboard } from './pages/institution/Dashboard';
import { useAuthStore } from './store/authStore';

// Protected Route Wrapper
const ProtectedRoute = ({ children, requiredRole }: { children: React.ReactNode, requiredRole: 'citizen' | 'institution' | 'admin' }) => {
  const { token, role } = useAuthStore();
  if (!token || role !== requiredRole) {
    // Redirect to respective login if not auth
    if (requiredRole === 'admin') return <Navigate to="/admin/login" replace />;
    if (requiredRole === 'institution') return <Navigate to="/institution/login" replace />;
    return <Navigate to="/citizen/login" replace />;
  }
  return children;
};

function App() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen font-sans flex flex-col relative overflow-hidden">
      
      {/* Decorative background orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-blue-400/20 blur-[100px] pointer-events-none mix-blend-multiply"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-purple-400/20 blur-[120px] pointer-events-none mix-blend-multiply"></div>

      {/* Header/Nav */}
      <header className="sticky top-0 z-50 glass-panel border-b-0 border-white/40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            onClick={() => navigate('/')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
              ID
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800">
              IDaaS <span className="text-blue-600 font-black">Indonesia</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-12 relative z-10 flex flex-col">
        <Routes>
          <Route path="/" element={
            <div className="flex flex-col items-center justify-center flex-1 animate-in fade-in zoom-in duration-700">
              <div className="text-center max-w-2xl mb-16">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel text-indigo-700 font-semibold text-sm mb-8">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600"></span>
                  </span>
                  Sistem Aktif & Terhubung Blockchain
                </div>
                <h1 className="text-5xl md:text-6xl font-black text-slate-900 mb-6 leading-[1.1] tracking-tight">
                  Identitas Digital Aman<br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                    Dalam Satu Genggaman
                  </span>
                </h1>
                <p className="text-xl text-slate-600 leading-relaxed max-w-xl mx-auto font-medium">
                  Transaksi identitas yang aman, transparan, dan terlindungi oleh teknologi Web3.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
                {/* Card Warga */}
                <div 
                  onClick={() => navigate('/citizen/dashboard')}
                  className="group glass-card p-10 rounded-[2.5rem] hover:shadow-2xl hover:shadow-blue-900/10 hover:-translate-y-2 transition-all duration-500 cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-400/20 to-transparent rounded-bl-full -z-10 transition-transform duration-700 group-hover:scale-150"></div>
                  <div className="w-16 h-16 bg-white/80 backdrop-blur-sm text-blue-600 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-indigo-600 group-hover:text-white transition-all duration-300">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                  </div>
                  <h2 className="text-3xl font-black text-slate-800 mb-4">Portal Warga</h2>
                  <p className="text-slate-600 mb-8 leading-relaxed font-medium">Kelola identitas digital Anda, akses QR Verifikasi, dan pantau riwayat penggunaan data secara transparan.</p>
                  <div className="flex items-center text-blue-600 font-bold group-hover:gap-3 transition-all">
                    Akses Portal <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                  </div>
                </div>

                {/* Card Instansi */}
                <div 
                  onClick={() => navigate('/institution/dashboard')}
                  className="group glass-card p-10 rounded-[2.5rem] hover:shadow-2xl hover:shadow-indigo-900/10 hover:-translate-y-2 transition-all duration-500 cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-purple-400/20 to-transparent rounded-bl-full -z-10 transition-transform duration-700 group-hover:scale-150"></div>
                  <div className="w-16 h-16 bg-white/80 backdrop-blur-sm text-indigo-600 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:bg-gradient-to-br group-hover:from-indigo-600 group-hover:to-purple-600 group-hover:text-white transition-all duration-300">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m3-4h1m-1 4h1m-5 8h5"></path></svg>
                  </div>
                  <h2 className="text-3xl font-black text-slate-800 mb-4">Portal Instansi</h2>
                  <p className="text-slate-600 mb-8 leading-relaxed font-medium">Verifikasi identitas warga dengan aman dan cepat menggunakan scanner QR dan persetujuan Smart Consent.</p>
                  <div className="flex items-center text-indigo-600 font-bold group-hover:gap-3 transition-all">
                    Masuk Dashboard <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                  </div>
                </div>

                {/* Card Admin */}
                <div 
                  onClick={() => navigate('/admin/login')}
                  className="group glass-card p-10 rounded-[2.5rem] hover:shadow-2xl hover:shadow-emerald-900/10 hover:-translate-y-2 transition-all duration-500 cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-emerald-400/20 to-transparent rounded-bl-full -z-10 transition-transform duration-700 group-hover:scale-150"></div>
                  <div className="w-16 h-16 bg-white/80 backdrop-blur-sm text-emerald-600 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:bg-gradient-to-br group-hover:from-emerald-600 group-hover:to-teal-600 group-hover:text-white transition-all duration-300">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"></path></svg>
                  </div>
                  <h2 className="text-3xl font-black text-slate-800 mb-4">Portal Admin</h2>
                  <p className="text-slate-600 mb-8 leading-relaxed font-medium">Pusat kendali ekosistem. Setujui instansi baru, kelola konfigurasi sistem, dan pastikan jaringan berjalan optimal.</p>
                  <div className="flex items-center text-emerald-600 font-bold group-hover:gap-3 transition-all">
                    Kelola Sistem <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                  </div>
                </div>
              </div>
            </div>
          } />
          
          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminAuth />} />
          <Route path="/admin/dashboard" element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } />

          {/* Citizen Routes */}
          <Route path="/citizen/login" element={<CitizenAuth />} />
          <Route path="/citizen/dashboard" element={
            <ProtectedRoute requiredRole="citizen">
              <CitizenDashboard />
            </ProtectedRoute>
          } />

          {/* Institution Routes */}
          <Route path="/institution/login" element={<InstitutionAuth />} />
          <Route path="/institution/dashboard" element={
            <ProtectedRoute requiredRole="institution">
              <InstitutionDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-6 relative z-10">
        <div className="max-w-5xl mx-auto px-4 text-center text-slate-500 font-medium text-sm">
          <p>© 2024 IDaaS Indonesia. Dibangun untuk keamanan identitas masa depan.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
