import { useEffect, useState } from 'react';
import { Lock, Mail, KeyRound, X, AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AdminLoginModalProps {
  isOpen: boolean;
  lang: 'en' | 'ar';
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminLoginModal({ isOpen, lang, onClose, onSuccess }: AdminLoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setSubmitting(false);

    if (authError) {
      setError(
        lang === 'ar'
          ? 'تعذر تسجيل الدخول: تأكد من البريد الإلكتروني وكلمة المرور.'
          : authError.message || 'Invalid email address or password.'
      );
      return;
    }

    setPassword('');
    onSuccess();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? 'تسجيل دخول الإدارة' : 'Admin Dashboard Login'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className="nab-glass w-full max-w-md rounded-2xl p-6 sm:p-8 border border-[#D4B98A]/30 shadow-2xl relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
          className="absolute top-4 right-4 p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-[#D4B98A]/15 border border-[#D4B98A]/35 flex items-center justify-center text-[#E8D5B0]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-3xl tracking-wide text-white leading-none">
              {lang === 'ar' ? 'دخول لوحة الإدارة' : 'ADMIN ACCESS'}
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              {lang === 'ar'
                ? 'سجّل الدخول بحساب الأدمن لرفع الصور والفيديوهات'
                : 'Sign in to upload photos, videos, and manage works'}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-500/15 border border-red-500/35 text-red-200 text-xs flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-login-email"
              className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5"
            >
              {lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-[#D4B98A] absolute top-3.5 left-3.5"
                aria-hidden="true"
              />
              <input
                id="admin-login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nizar.batayneh97@gmail.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0B0E12] border border-white/15 focus:border-[#D4B98A] focus:outline-none text-sm text-white"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-login-password"
              className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5"
            >
              {lang === 'ar' ? 'كلمة المرور' : 'Password'}
            </label>
            <div className="relative">
              <KeyRound
                className="w-4 h-4 text-[#D4B98A] absolute top-3.5 left-3.5"
                aria-hidden="true"
              />
              <input
                id="admin-login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#0B0E12] border border-white/15 focus:border-[#D4B98A] focus:outline-none text-sm text-white"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-2.5 right-2.5 p-1.5 rounded-lg text-gray-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="nab-btn-gold w-full py-3 rounded-xl font-display text-xl tracking-wider cursor-pointer mt-2 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{lang === 'ar' ? 'دخول' : 'SIGN IN'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
