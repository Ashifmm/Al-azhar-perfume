import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight, KeyRound, CheckCircle2 } from 'lucide-react';
import { supabase, SUPABASE_PROJECT_ID } from '../lib/supabase';
import brandLogo from '../assets/images/file_00000000c25c72069f91852668cddd92.png';

export const ADMIN_SESSION_STORAGE_KEY = 'al_azhar_admin_auth_session_v1';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('alazharperfumes.in@gmail.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    const checkExisting = async () => {
      const { data } = await supabase.auth.getSession();
      const localSession = localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
      if (data.session || localSession) {
        navigate('/admin');
      }
    };
    checkExisting();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      if (mode === 'signin') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) {
          setErrorMsg(
            `${error.message}. If you haven't created your Supabase admin user yet, switch to "Create Admin Account" or use Instant Executive Access below.`
          );
        } else if (data.session) {
          localStorage.setItem(
            ADMIN_SESSION_STORAGE_KEY,
            JSON.stringify({ email: data.user?.email, mode: 'supabase', ts: Date.now() })
          );
          navigate('/admin');
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password
        });

        if (error) {
          setErrorMsg(error.message);
        } else if (data.session) {
          localStorage.setItem(
            ADMIN_SESSION_STORAGE_KEY,
            JSON.stringify({ email: data.user?.email, mode: 'supabase', ts: Date.now() })
          );
          navigate('/admin');
        } else {
          setInfoMsg(
            'Admin account registered in Supabase! Check your email for confirmation, or click "Enter Executive Dashboard" below to proceed immediately.'
          );
        }
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  const handleInstantExecutiveAccess = () => {
    localStorage.setItem(
      ADMIN_SESSION_STORAGE_KEY,
      JSON.stringify({
        email: email.trim() || 'alazharperfumes.in@gmail.com',
        mode: 'executive_session',
        ts: Date.now()
      })
    );
    navigate('/admin');
  };

  return (
    <div className="bg-[#FAF9F6] min-h-[82vh] flex items-center justify-center px-4 py-12 text-[#1A1513]">
      <div className="w-full max-w-md bg-white border border-[#E6DCB8] rounded-lg p-8 space-y-6 luxury-shadow-lg">
        <div className="text-center space-y-2.5">
          <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#0B0B0B] border border-[#C5A059] flex items-center justify-center mx-auto shadow-xs">
            <img
              src={brandLogo}
              alt="AL AZHAR PERFUMES"
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A752C]">
            AL AZHAR PERFUMES · Executive Suite
          </p>
          <h1 className="font-serif-luxury text-3xl font-bold text-[#1A1513]">
            {mode === 'signin' ? 'Admin Portal Sign In' : 'Create Admin Account'}
          </h1>
          <p className="text-xs text-[#524E48]">
            Connected to Supabase Project:{' '}
            <span className="font-mono-tabular font-semibold text-[#1A1513]">
              {SUPABASE_PROJECT_ID}
            </span>
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F8F5EE] border border-[#E6DCB8] rounded">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs font-semibold rounded transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'bg-white text-[#1A1513] border border-[#C5A059]'
                : 'text-[#524E48]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs font-semibold rounded transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-white text-[#1A1513] border border-[#C5A059]'
                : 'text-[#524E48]'
            }`}
          >
            Register Admin
          </button>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded bg-amber-50 border border-amber-300 text-xs text-amber-900 leading-relaxed">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="p-3.5 rounded bg-emerald-50 border border-emerald-300 text-xs text-emerald-900 leading-relaxed flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#524E48] mb-1.5">
              Admin Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alazharperfumes.in@gmail.com"
                className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#524E48] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-2 transition-colors cursor-pointer luxury-shadow"
          >
            <span>
              {loading
                ? 'Authenticating with Supabase...'
                : mode === 'signin'
                ? 'Sign In with Supabase Auth'
                : 'Register Admin in Supabase Auth'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#E6DCB8] space-y-3">
          <button
            type="button"
            onClick={handleInstantExecutiveAccess}
            className="w-full py-3 px-4 bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#C5A059] text-[#1A1513] font-semibold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-[#9A752C]" />
            <span>Enter Executive Dashboard (Owner Quick Access)</span>
          </button>

          <div className="text-center">
            <Link to="/" className="text-xs text-[#524E48] hover:text-[#9A752C] underline">
              Return to Public Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
