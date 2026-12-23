import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Mail, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { isValidEmail, isValidIndianPhone, isValidOtp } from '../utils/validation';

type AuthMode = 'signin' | 'signup' | 'phone' | 'forgot';

export function AuthPage() {
  const navigate = useNavigate();
  const { signInWithEmail, signInWithPhone, signInWithGoogle } = useAuth();
  const { t } = useLocale();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetSuccess(false);

    if (mode === 'forgot') {
      if (!isValidEmail(email)) {
        setError('Please enter a valid email address.');
        return;
      }
      setResetSuccess(true);
      return;
    }

    if (mode === 'phone') {
      if (!isValidIndianPhone(phone)) {
        setError('Enter a valid 10-digit Indian mobile number.');
        return;
      }
      if (!otpSent) {
        setOtpSent(true);
        return;
      }
      if (!isValidOtp(otp)) {
        setError('Enter the 4–6 digit OTP (try 482910 in demo mode).');
        return;
      }
      signInWithPhone(phone);
      navigate('/profile');
      return;
    }

    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    // Passwords are intentionally discarded immediately and NEVER saved.
    signInWithEmail(email, mode === 'signup' ? name : undefined);
    setPassword('');
    navigate('/profile');
  };

  const handleGoogle = () => {
    signInWithGoogle();
    navigate('/profile');
  };

  return (
    <main className="max-w-lg mx-auto px-4 sm:px-6 py-14 lg:py-20">
      <div className="border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 bg-[#FFFFFF] dark:bg-[#1A1A18] p-7 sm:p-10">
        <p className="text-xs uppercase tracking-[0.12em] text-[#5F5C56] dark:text-[#A9A59E]">
          VASTRA Membership
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
          {mode === 'signup'
            ? t('auth.signUp')
            : mode === 'forgot'
              ? 'Reset Password'
              : t('auth.title')}
        </h1>
        <p className="mt-2 text-xs text-[#5F5C56] dark:text-[#A9A59E]">
          Simulated authentication for demo purposes. Passwords are never saved.
        </p>

        {/* Mode Switcher */}
        <div className="mt-6 grid grid-cols-3 border border-[#1A1918]/15 dark:border-[#F3F2EE]/15 p-1 text-xs">
          <button
            type="button"
            onClick={() => { setMode('signin'); setError(''); setOtpSent(false); setResetSuccess(false); }}
            className={`py-2 font-medium transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'bg-[#1A1918] text-[#F7F6F3] dark:bg-[#F3F2EE] dark:text-[#121211]'
                : 'text-[#5F5C56] dark:text-[#A9A59E]'
            }`}
          >
            {t('auth.signIn')}
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); setOtpSent(false); setResetSuccess(false); }}
            className={`py-2 font-medium transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-[#1A1918] text-[#F7F6F3] dark:bg-[#F3F2EE] dark:text-[#121211]'
                : 'text-[#5F5C56] dark:text-[#A9A59E]'
            }`}
          >
            {t('auth.signUp')}
          </button>
          <button
            type="button"
            onClick={() => { setMode('phone'); setError(''); setResetSuccess(false); }}
            className={`py-2 font-medium transition-colors cursor-pointer ${
              mode === 'phone'
                ? 'bg-[#1A1918] text-[#F7F6F3] dark:bg-[#F3F2EE] dark:text-[#121211]'
                : 'text-[#5F5C56] dark:text-[#A9A59E]'
            }`}
          >
            {t('auth.phone')}
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ananya Sharma"
                className="w-full px-3.5 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
              />
            </div>
          )}

          {(mode === 'signin' || mode === 'signup' || mode === 'forgot') && (
            <div>
              <label htmlFor="auth-email" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                {t('auth.email')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#5F5C56] absolute left-3 top-3" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                />
              </div>
            </div>
          )}

          {(mode === 'signin' || mode === 'signup') && (
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="auth-password" className="text-xs text-[#5F5C56] dark:text-[#A9A59E]">
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setError(''); }}
                    className="text-xs underline text-[#A62639] dark:text-[#D94F62] cursor-pointer"
                  >
                    {t('auth.forgot')}
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
              />
            </div>
          )}

          {mode === 'phone' && (
            <>
              <div>
                <label htmlFor="auth-phone" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                  Indian Mobile Number (+91)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#5F5C56] absolute left-3 top-3" />
                  <input
                    id="auth-phone"
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full pl-9 pr-3.5 py-2.5 text-sm font-mono border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                  />
                </div>
              </div>
              {otpSent && (
                <div>
                  <label htmlFor="auth-otp" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                    Enter OTP (demo code: <span className="font-mono">482910</span>)
                  </label>
                  <input
                    id="auth-otp"
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="482910"
                    className="w-full px-3.5 py-2.5 text-sm font-mono tracking-widest border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                  />
                </div>
              )}
            </>
          )}

          {error && (
            <p role="alert" className="text-xs text-[#A62639] dark:text-[#D94F62]">
              {error}
            </p>
          )}

          {resetSuccess && (
            <p className="text-xs text-[#2E5D46] dark:text-[#7BC49F] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Simulated password reset link prepared for {email}.
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 px-5 text-sm font-medium bg-[#A62639] hover:bg-[#881D2D] dark:bg-[#D94F62] dark:hover:bg-[#E56879] text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>
              {mode === 'forgot'
                ? 'Send Reset Link'
                : mode === 'phone'
                  ? otpSent
                    ? 'Verify & Sign In'
                    : 'Send OTP'
                  : mode === 'signup'
                    ? t('auth.signUp')
                    : t('auth.signIn')}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs text-[#5F5C56] dark:text-[#A9A59E]">
          <span className="flex-1 h-px bg-[#1A1918]/12 dark:bg-[#F3F2EE]/12" />
          <span>or</span>
          <span className="flex-1 h-px bg-[#1A1918]/12 dark:bg-[#F3F2EE]/12" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          className="w-full py-2.5 px-4 text-sm font-medium border border-[#1A1918]/25 dark:border-[#F3F2EE]/25 hover:border-[#1A1918] dark:hover:border-[#F3F2EE] transition-colors cursor-pointer"
        >
          {t('auth.google')}
        </button>

        {mode === 'forgot' && (
          <button
            type="button"
            onClick={() => { setMode('signin'); setResetSuccess(false); setError(''); }}
            className="mt-4 w-full text-center text-xs underline text-[#5F5C56] dark:text-[#A9A59E] cursor-pointer"
          >
            Back to Sign In
          </button>
        )}
      </div>
    </main>
  );
}
