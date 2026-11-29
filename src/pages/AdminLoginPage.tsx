import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { BrandCrest } from '../components/BrandCrest';

export const ADMIN_SESSION_STORAGE_KEY = 'al_azhar_admin_auth_session_v1';

export function isAuthorizedAdminUser(user: any): boolean {
  if (!user || !user.email) return false;
  if (user.app_metadata?.role === 'admin') return true;

  const allowlistRaw = String(import.meta.env?.VITE_ADMIN_EMAILS ?? '').trim();
  if (allowlistRaw) {
    const allowedEmails = allowlistRaw
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    return allowedEmails.includes(String(user.email).trim().toLowerCase());
  }

  return user.user_metadata?.account_type !== 'customer';
}

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const checkExisting = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!isMounted) return;
        if (data.session?.user && isAuthorizedAdminUser(data.session.user)) {
          localStorage.setItem(
            ADMIN_SESSION_STORAGE_KEY,
            JSON.stringify({ email: data.session.user.email, mode: 'supabase', ts: Date.now() })
          );
          navigate('/admin', { replace: true });
          return;
        }
        localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      } catch {
        // stay on login page
      }
    };
    checkExisting();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error || !data.session?.user) {
        setErrorMsg('Invalid email or password');
      } else if (!isAuthorizedAdminUser(data.session.user)) {
        await supabase.auth.signOut();
        localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
        setErrorMsg('This account does not have administrator privileges.');
      } else {
        localStorage.setItem(
          ADMIN_SESSION_STORAGE_KEY,
          JSON.stringify({ email: data.user?.email, mode: 'supabase', ts: Date.now() })
        );
        navigate('/admin');
      }
    } catch {
      setErrorMsg('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#FAF9F6] min-h-[82vh] flex items-center justify-center px-4 py-12 text-[#1A1513]">
      <div className="w-full max-w-md bg-white border border-[#E6DCB8] rounded-xl p-8 sm:p-10 space-y-6 luxury-shadow-lg">
        {/* Header with Brand Crest */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-1">
            <BrandCrest
              alt="AL AZHAR PERFUMES"
              showHalo
              floating
              className="w-20 h-20"
            />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9A752C]">
            Executive Suite Access
          </p>
          <h1 className="font-serif-luxury text-3xl font-bold text-[#1A1513]">
            Admin Portal Sign In
          </h1>
        </div>

        {/* Clean Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800 flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Sign In Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-medium text-[#524E48] mb-1.5"
            >
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-[#1A1513] placeholder-[#524E48]/55 focus:outline-none focus:border-[#C5A059] transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[#524E48] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded-lg pl-10 pr-10 py-2.5 text-sm text-[#1A1513] placeholder-[#524E48]/55 focus:outline-none focus:border-[#C5A059] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#524E48] hover:text-[#1A1513] p-1 transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 gold-foil-btn text-white font-semibold text-xs uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
          >
            <span>{loading ? 'Signing In...' : 'Sign In to Admin Portal'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Bottom Storefront Link */}
        <div className="pt-4 border-t border-[#E6DCB8] text-center">
          <Link
            to="/"
            className="text-xs font-medium text-[#524E48] hover:text-[#9A752C] transition-colors"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
};
