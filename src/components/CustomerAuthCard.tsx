import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  KeyRound
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandCrest } from './BrandCrest';

interface CustomerAuthCardProps {
  onSuccess?: () => void;
  initialMode?: 'signin' | 'signup';
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  showCrest?: boolean;
  showFooterShopLink?: boolean;
}

export const CustomerAuthCard: React.FC<CustomerAuthCardProps> = ({
  onSuccess,
  initialMode = 'signin',
  eyebrow = 'Private Collector Vault',
  title,
  subtitle = 'Access your saved fragrance orders, instant shipping details, and royal order receipts.',
  showCrest = true,
  showFooterShopLink = true
}) => {
  const { loginCustomer, registerCustomer, requestPasswordReset, storeSettings } = useStore();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [resetIdentifier, setResetIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resetMessages = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await loginCustomer(identifier, password);
      if (!res.ok) {
        setErrorMsg(res.message);
      } else {
        onSuccess?.();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await registerCustomer(fullName, signupEmail, phone, password);
      if (!res.ok) {
        setErrorMsg(res.message);
      } else {
        onSuccess?.();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await requestPasswordReset(resetIdentifier);
      if (!res.ok) {
        setErrorMsg(res.message);
      } else {
        setSuccessMsg(res.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const resolvedTitle =
    title ||
    (mode === 'signin'
      ? 'Patron Sign In'
      : mode === 'signup'
      ? 'Create Free Account'
      : 'Reset Your Password');

  return (
    <div className="w-full bg-white border border-[#C5A059] rounded-lg p-6 sm:p-8 space-y-6 luxury-shadow-lg">
      {/* Header */}
      <div className="text-center space-y-2">
        {showCrest && (
          <div className="flex justify-center">
            <BrandCrest alt={storeSettings.store_name} className="w-16 h-16" />
          </div>
        )}
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A752C]">
          {eyebrow}
        </p>
        <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#1A1513]">
          {resolvedTitle}
        </h2>
        <p className="text-xs text-[#524E48] leading-relaxed">{subtitle}</p>
      </div>

      {/* Mode Switch Tabs (Sign In / Create Account) */}
      {mode !== 'forgot' && (
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F8F5EE] border border-[#E6DCB8] rounded-lg">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              resetMessages();
            }}
            className={`py-2.5 text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'bg-[#C5A059] text-white shadow-xs'
                : 'text-[#524E48] hover:text-[#1A1513]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              resetMessages();
            }}
            className={`py-2.5 text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-[#C5A059] text-white shadow-xs'
                : 'text-[#524E48] hover:text-[#1A1513]'
            }`}
          >
            Create Account
          </button>
        </div>
      )}

      {/* Alerts */}
      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded bg-red-50 border border-red-200 text-xs text-red-800 font-medium flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="p-4 rounded bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Reset Link Sent</p>
            <p>{successMsg}</p>
          </div>
        </div>
      )}

      {/* SIGN IN FORM */}
      {mode === 'signin' && (
        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label
              htmlFor="patron-signin-identifier"
              className="block text-xs font-medium text-[#524E48] mb-1.5"
            >
              Email or Mobile Number *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="patron-signin-identifier"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter your email or 10-digit mobile"
                className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="patron-signin-password"
                className="block text-xs font-medium text-[#524E48]"
              >
                Password *
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetIdentifier(identifier);
                  setMode('forgot');
                  resetMessages();
                }}
                className="text-xs font-semibold text-[#9A752C] hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="patron-signin-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-10 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#524E48] hover:text-[#1A1513] p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 gold-foil-btn text-white font-semibold text-xs uppercase tracking-wider rounded transition-all cursor-pointer min-h-[44px] disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Sign In to My Account'}
          </button>
        </form>
      )}

      {/* SIGN UP FORM */}
      {mode === 'signup' && (
        <form onSubmit={handleSignUp} className="space-y-4">
          <div>
            <label
              htmlFor="patron-signup-name"
              className="block text-xs font-medium text-[#524E48] mb-1.5"
            >
              Full Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="patron-signup-name"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="patron-signup-phone"
              className="block text-xs font-medium text-[#524E48] mb-1.5"
            >
              10-Digit Mobile Number *
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-3 bg-[#F8F5EE] border border-r-0 border-[#E6DCB8] rounded-l text-xs font-mono-tabular font-semibold text-[#9A752C]">
                +91
              </span>
              <div className="relative flex-1">
                <Phone className="w-4 h-4 text-[#9A752C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="patron-signup-phone"
                  type="tel"
                  required
                  maxLength={10}
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9876543210"
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded-r pl-9 pr-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="patron-signup-email"
              className="block text-xs font-medium text-[#524E48] mb-1.5"
            >
              Email Address *{' '}
              <span className="text-[11px] text-[#524E48]/80 font-normal">
                (Used for receipts &amp; password reset)
              </span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="patron-signup-email"
                type="email"
                required
                autoComplete="email"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="patron-signup-password"
              className="block text-xs font-medium text-[#524E48] mb-1.5"
            >
              Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="patron-signup-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-10 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#524E48] hover:text-[#1A1513] p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 gold-foil-btn text-white font-semibold text-xs uppercase tracking-wider rounded transition-all cursor-pointer min-h-[44px] disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create My Free Account'}
          </button>
        </form>
      )}

      {/* FORGOT PASSWORD FORM */}
      {mode === 'forgot' && (
        <form onSubmit={handleForgotPassword} className="space-y-4">
          <div className="p-3.5 rounded bg-[#F8F5EE] border border-[#E6DCB8] text-xs text-[#524E48] flex items-start gap-2.5">
            <KeyRound className="w-4 h-4 text-[#9A752C] shrink-0 mt-0.5" />
            <span>
              Enter your registered <strong>Email Address</strong> or{' '}
              <strong>10-digit Mobile Number</strong>. We will send a secure password reset link to your registered email.
            </span>
          </div>

          <div>
            <label
              htmlFor="patron-reset-identifier"
              className="block text-xs font-medium text-[#524E48] mb-1.5"
            >
              Registered Email or Mobile Number *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="patron-reset-identifier"
                type="text"
                required
                value={resetIdentifier}
                onChange={(e) => setResetIdentifier(e.target.value)}
                placeholder="Email address or 10-digit mobile number"
                className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 gold-foil-btn text-white font-semibold text-xs uppercase tracking-wider rounded transition-all cursor-pointer min-h-[44px] disabled:opacity-60"
          >
            {loading ? 'Sending Reset Link...' : 'Send Password Reset Email'}
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('signin');
              resetMessages();
            }}
            className="w-full py-2.5 text-xs font-semibold text-[#524E48] hover:text-[#1A1513] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </button>
        </form>
      )}

      {showFooterShopLink && (
        <div className="pt-4 border-t border-[#E6DCB8] text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A752C] hover:underline"
          >
            <span>Continue Exploring Luxury Perfumes &amp; Attars</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
};
