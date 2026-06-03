import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { Logo } from '../components/Logo';
import { User, Lock, Eye, EyeOff, LogIn, Phone, Mail, Clock, HelpCircle, ShieldAlert, X } from 'lucide-react';
import { supportContact } from '../data/mockData';

export const Login: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSupportModal, setShowSupportModal] = useState(false);

  const { login, isLoading, user } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  // If already logged in, redirect immediately
  React.useEffect(() => {
    if (user) {
      const destination = user.role === 'admin' ? '/admin' : '/dashboard';
      navigate(destination, { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!identifier.trim() || !password) {
      setErrorMsg('Silakan isi semua kolom.');
      return;
    }

    const res = await login(identifier, password);
    if (res.success) {
      // Find where user was trying to go or route to default
      const from = (location.state as any)?.from?.pathname || 
                    (identifier.toLowerCase().includes('admin') || identifier === 'EMP-10001' ? '/admin' : '/dashboard');
      navigate(from, { replace: true });
    } else {
      setErrorMsg(res.error || 'Autentikasi gagal. Silakan periksa kembali kredensial Anda.');
    }
  };

  // Helper function for quick log in (for demo testing)
  const handleQuickLogin = (role: 'admin' | 'user') => {
    if (role === 'admin') {
      setIdentifier('admin@helpdesk.com');
      setPassword('admin123');
    } else {
      setIdentifier('ahmad@helpdesk.com');
      setPassword('user123');
    }
  };

  return (
    <div className="min-height-screen flex flex-col items-center justify-center px-4 py-12 relative min-h-screen">
      {/* Background Dots Pattern handled in index.css */}

      {/* Main Card */}
      <div className="w-full max-w-[460px] bg-white rounded-2xl shadow-xl border border-slate-100 p-8 md:p-10 animate-fade-in relative z-10">
        
        {/* Logo Stacked */}
        <div className="flex flex-col items-center mb-8">
          <Logo showText={false} size="lg" />
          <h2 className="font-display font-bold text-[#064e4e] text-2xl mt-4 leading-tight">Masuk</h2>
          <p className="text-slate-500 text-sm mt-1">Akses aman ke Sistem IT Helpdesk</p>
        </div>

        {/* Demo Credentials Alert Drawer */}
        <div className="mb-6 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-brand-teal mb-2">
            <HelpCircle size={14} />
            <span>Akses Cepat Developer:</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickLogin('admin')}
              className="px-2 py-1.5 bg-brand-teal-bg text-brand-teal font-medium rounded hover:bg-slate-200 text-left transition-colors border border-teal-100 cursor-pointer"
            >
              💼 Masuk Admin
            </button>
            <button
              onClick={() => handleQuickLogin('user')}
              className="px-2 py-1.5 bg-brand-gold-light text-brand-gold-hover font-medium rounded hover:bg-slate-200 text-left transition-colors border border-amber-100 cursor-pointer"
            >
              👤 Masuk Karyawan
            </button>
          </div>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div className="mb-6 flex items-start gap-2.5 bg-rose-50 border border-rose-100 text-rose-700 text-sm rounded-xl p-3.5 animate-pulse">
            <ShieldAlert size={18} className="shrink-0 mt-0.5" />
            <div>{errorMsg}</div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Employee ID / Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              ID Karyawan / Email <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <User size={18} />
              </span>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Contoh: EMP-10293 atau email"
                disabled={isLoading}
                className="w-full pl-10 pr-4 py-3 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-brand-teal rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-brand-teal-bg/30 transition-all text-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Kata Sandi <span className="text-rose-500">*</span>
              </label>
              <a
                href="#forgot-password"
                onClick={(e) => {
                  e.preventDefault();
                  alert('Pemulihan kata sandi ditangani oleh dukungan IT. Silakan klik "Hubungi IT Support" di bagian bawah halaman.');
                }}
                className="text-xs font-semibold text-brand-teal hover:text-brand-teal-light hover:underline"
              >
                Lupa Kata Sandi?
              </a>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Lock size={18} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isLoading}
                className="w-full pl-10 pr-10 py-3 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-brand-teal rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-brand-teal-bg/30 transition-all text-sm tracking-widest"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4.5 w-4.5 rounded border-slate-300 text-brand-teal focus:ring-brand-teal-bg focus:ring-offset-0 cursor-pointer"
            />
            <label htmlFor="remember-me" className="ml-2.5 text-sm font-medium text-slate-600 select-none cursor-pointer">
              Ingat Saya
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-[#064e4e] hover:bg-brand-teal-hover text-white py-3.5 px-4 rounded-xl font-semibold shadow-md focus:outline-none focus:ring-4 focus:ring-brand-teal-bg/50 transition-all active:scale-[0.99] disabled:opacity-75 disabled:pointer-events-none text-sm mt-2 cursor-pointer"
          >
            {isLoading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
            ) : (
              <>
                Masuk <LogIn size={18} />
              </>
            )}
          </button>
        </form>

        {/* Footer Contact Support */}
        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <button
            onClick={() => setShowSupportModal(true)}
            className="inline-flex items-center gap-2 text-slate-500 hover:text-brand-teal font-semibold text-xs transition-colors py-1 cursor-pointer"
          >
            🎧 Butuh akses? <span className="text-[#064e4e] font-bold border-b border-brand-teal/30 hover:border-brand-teal">Hubungi IT Support</span>
          </button>
        </div>
      </div>

      {/* Brand logo at the bottom corner/center background */}
      <div className="mt-8 text-center text-slate-400 text-xs">
        © 2026 JuaraCoding Helpdesk IT System. Hak Cipta Dilindungi.
      </div>

      {/* IT Support Contact Modal */}
      {showSupportModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in">
            <div className="bg-brand-teal text-white p-6 relative">
              <button 
                onClick={() => setShowSupportModal(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-lg transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
              <h3 className="font-display font-bold text-xl">Direktori IT Support</h3>
              <p className="text-teal-100 text-xs mt-1">Hubungi administrator sistem untuk mendapatkan bantuan teknis</p>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-brand-teal-bg text-brand-teal rounded-xl">
                  <Phone size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Telepon / WhatsApp</h4>
                  <p className="text-slate-800 font-semibold">{supportContact.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-brand-teal-bg text-brand-teal rounded-xl">
                  <Mail size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Dukungan Email</h4>
                  <a href={`mailto:${supportContact.email}`} className="text-brand-teal font-semibold hover:underline">
                    {supportContact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-brand-gold-light text-brand-gold-hover rounded-xl">
                  <Clock size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Jam Operasional</h4>
                  <p className="text-slate-800 font-semibold">{supportContact.hours}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-brand-teal-bg text-brand-teal rounded-xl">
                  <HelpCircle size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Saluran Telegram</h4>
                  <p className="text-slate-800 font-semibold">{supportContact.telegram}</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-4 flex justify-end">
              <button 
                onClick={() => setShowSupportModal(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-350 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
