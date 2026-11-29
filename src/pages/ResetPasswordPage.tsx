import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useStore } from '../context/StoreContext';
import { BrandCrest } from '../components/BrandCrest';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { updateCustomerPassword, storeSettings, cart } = useStore();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [updatedOk, setUpdatedOk] = useState(false);

  useEffect(() => {
    let isMounted = true;

    // Surface any Supabase link error from URL hash or query parameters
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const searchParams = new URLSearchParams(window.location.search);
    const urlError =
      hashParams.get('error_description') ||
      searchParams.get('error_description') ||
      hashParams.get('error') ||
      searchParams.get('error');

    if (urlError && isMounted) {
      setErrorMsg(
        decodeURIComponent(urlError).replace(/\+/g, ' ') ||
          'This password reset link is invalid or has expired. Please request a new one.'
      );
    }

    const checkSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!isMounted) return;
        if (data?.session?.user) {
          setHasRecoverySession(true);
        }
      } catch {
        // ignore
      } finally {
        if (isMounted) setIsCheckingSession(false);
      }
    };

    void checkSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session?.user)) {
        setHasRecoverySession(true);
        setIsCheckingSession(false);
        setErrorMsg(null);
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter carefully.');
      return;
    }

    setLoading(true);
    try {
      const res = await updateCustomerPassword(newPassword);
      if (!res.ok) {
        setErrorMsg(res.message);
      } else {
        setUpdatedOk(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const nextDestination = cart.length > 0 ? '/checkout' : '/orders';

  return (
    <div className="bg-[#FAF9F6] min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-8 text-[#1A1513]">
      <div className="w-full max-w-md bg-white border border-[#C5A059] rounded-lg p-6 sm:p-8 space-y-6 luxury-shadow-lg">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandCrest alt={storeSettings.store_name} className="w-16 h-16" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A752C]">
            Account Recovery
          </p>
          <h1 className="font-serif-luxury text-3xl font-bold text-[#1A1513]">
            Set New Password
          </h1>
          <p className="text-xs text-[#524E48]">
            Choose a strong password of at least 6 characters for your {storeSettings.store_name} account.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded bg-red-50 border border-red-200 text-xs text-red-800 font-medium flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {updatedOk ? (
          <div className="space-y-5 text-center py-2">
            <div className="p-4 rounded bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
              <p className="font-semibold text-sm">Password Updated Successfully</p>
              <p>You are now signed in with your new password.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate(nextDestination, { replace: true })}
              className="w-full py-3.5 px-6 gold-foil-btn text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{cart.length > 0 ? 'Continue to Checkout' : 'Go to My Orders'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : isCheckingSession ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-8 h-8 rounded-full border-2 border-[#C5A059] border-t-transparent animate-spin mx-auto" />
            <p className="text-xs text-[#524E48]">Verifying your secure recovery link...</p>
          </div>
        ) : !hasRecoverySession ? (
          <div className="space-y-4 text-center py-2">
            <p className="text-xs text-[#524E48] leading-relaxed">
              Your recovery session was not detected or has expired. Please request a fresh password reset email from the Sign In page.
            </p>
            <Link
              to="/login"
              className="w-full py-3.5 px-6 gold-foil-btn text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-2"
            >
              <span>Return to Sign In &amp; Reset</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="reset-new-password"
                className="block text-xs font-medium text-[#524E48] mb-1.5"
              >
                New Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reset-new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-10 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#524E48] hover:text-[#1A1513] p-1 cursor-pointer"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="block text-xs font-medium text-[#524E48] mb-1.5"
              >
                Confirm New Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reset-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-10 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#524E48] hover:text-[#1A1513] p-1 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 gold-foil-btn text-white font-semibold text-xs uppercase tracking-wider rounded transition-all cursor-pointer min-h-[44px] disabled:opacity-60"
            >
              {loading ? 'Updating Password...' : 'Save New Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
