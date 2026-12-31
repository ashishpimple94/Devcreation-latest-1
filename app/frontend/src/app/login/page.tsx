'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useNotificationStore } from '@/store/notificationStore';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { getApiUrl } from '@/lib/api';
import './login.css';

type LoginMode = 'otp' | 'email' | 'register';

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const sendOtp = useAuthStore((s) => s.sendOtp);
  const loginWithOtp = useAuthStore((s) => s.loginWithOtp);
  const register = useAuthStore((s) => s.register);
  const refreshCart = useCartStore((s) => s.refresh);
  const refreshNotifications = useNotificationStore((s) => s.refresh);
  const { error, success, info } = useToast();
  const status = useAuthStore((s) => s.status);

  const [mode, setMode] = useState<LoginMode>('otp');
  const [entering, setEntering] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setEntering(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  // Mobile OTP States
  const [phone, setPhone] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [otpSent, setOtpSent] = useState(false);
  const [unverifiedTrialNotice, setUnverifiedTrialNotice] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  // Email States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [takingLong, setTakingLong] = useState(false);

  // Register States
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [loadingReg, setLoadingReg] = useState(false);
  const [regDone, setRegDone] = useState(false);

  const regScore = (() => {
    const pw = regPassword;
    if (!pw) return 0;
    let s = 0;
    if (pw.length >= 8) s++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
    if (/\d/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return s;
  })();

  // If already authenticated, redirect to collection or requested page
  useEffect(() => {
    if (status === 'authenticated') {
      const redirect = params.get('redirect');
      const target = redirect && redirect !== '/login' && redirect !== '/account' ? redirect : '/products';
      router.replace(target);
    }
  }, [status, params, router]);

  // Pre-warm backend when login page opens so cold-start delay is eliminated
  useEffect(() => {
    fetch(`${getApiUrl()}/health`, { method: 'GET' }).catch(() => {});
  }, []);

  // OTP Countdown Timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (loadingEmail || verifyingOtp) {
      timer = setTimeout(() => setTakingLong(true), 2500);
    } else {
      setTakingLong(false);
    }
    return () => clearTimeout(timer);
  }, [loadingEmail, verifyingOtp]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = phone.replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) {
      error('Please enter a valid 10-digit mobile number');
      return;
    }
    setSendingOtp(true);
    try {
      const res = await sendOtp(clean);
      setOtpSent(true);
      setCountdown(30);
      setOtpDigits(['', '', '', '', '', '']);

      if (res.provider === 'simulated' && res.demoOtp) {
        setUnverifiedTrialNotice(res.demoOtp);
        info(`Twilio Trial mode: Real SMS is active for +91 9090385555. For test numbers, code is ${res.demoOtp}`);
      } else {
        setUnverifiedTrialNotice(null);
        success(`Verification code sent to +91 ${clean}`);
      }

      // Auto-focus first digit box
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    } catch (err) {
      error(err instanceof Error ? err.message : 'Could not send verification code. Please try again.');
    } finally {
      setSendingOtp(false);
    }
  };

  const submitOtpVerification = async (code: string) => {
    const clean = phone.replace(/\D/g, '').slice(-10);
    if (clean.length !== 10 || code.length !== 6) return;

    setVerifyingOtp(true);
    try {
      const { isNewCustomer } = await loginWithOtp(clean, code);

      // New user — redirect to profile completion form before entering the store
      if (isNewCustomer) {
        router.push(`/complete-profile?phone=${encodeURIComponent(clean)}`);
        return;
      }

      // Existing user — proceed normally
      refreshCart().catch(() => {});
      refreshNotifications().catch(() => {});

      const currentUser = useAuthStore.getState().user;
      success(`Welcome to Dev Creation, ${currentUser?.name || 'Customer'}!`);

      let redirect = params.get('redirect');
      if (!redirect || redirect === '/account' || redirect === '/login') {
        redirect = '/products';
      }
      router.push(redirect);
    } catch (err) {
      error(err instanceof Error ? err.message : 'Invalid verification code. Please check your SMS.');
      setVerifyingOtp(false);
      inputRefs.current[0]?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 6) {
      error('Please enter the complete 6-digit verification code');
      return;
    }
    submitOtpVerification(code);
  };

  const handleDigitChange = (index: number, val: string) => {
    const numeric = val.replace(/\D/g, '');
    if (!numeric) {
      const updated = [...otpDigits];
      updated[index] = '';
      setOtpDigits(updated);
      return;
    }

    // Mobile SMS autofill / multi-digit paste: distribute across all 6 boxes
    if (numeric.length > 1) {
      const updated = [...otpDigits];
      for (let i = 0; i < 6; i++) {
        if (numeric[i] !== undefined) updated[i] = numeric[i];
      }
      setOtpDigits(updated);
      if (numeric.length >= 6) {
        inputRefs.current[5]?.focus();
        submitOtpVerification(numeric.slice(0, 6));
      } else {
        inputRefs.current[Math.min(numeric.length, 5)]?.focus();
      }
      return;
    }

    const digit = numeric.slice(-1);
    const updated = [...otpDigits];
    updated[index] = digit;
    setOtpDigits(updated);

    // Jump to next input
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are typed
    const fullCode = updated.join('');
    if (fullCode.length === 6) {
      submitOtpVerification(fullCode);
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePasteOtp = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const updated = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      updated[i] = pasted[i] || '';
    }
    setOtpDigits(updated);

    if (pasted.length === 6) {
      inputRefs.current[5]?.focus();
      submitOtpVerification(pasted);
    } else {
      inputRefs.current[Math.min(pasted.length, 5)]?.focus();
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingEmail(true);
    try {
      await login(email.trim(), password);
      refreshCart().catch(() => {});
      refreshNotifications().catch(() => {});

      const currentUser = useAuthStore.getState().user;
      success(`Welcome back, ${currentUser?.name || 'Customer'}!`);

      let redirect = params.get('redirect');
      if (!redirect || redirect === '/account' || redirect === '/login') {
        redirect = '/products';
      }
      router.push(redirect);
    } catch (err) {
      error(err instanceof Error ? err.message : 'Login failed. Please check your credentials.');
      setLoadingEmail(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword.length < 8) { error('Password must be at least 8 characters'); return; }
    setLoadingReg(true);
    try {
      await register({ name: regName, email: regEmail, password: regPassword });
      refreshCart().catch(() => {});
      refreshNotifications().catch(() => {});
      const currentUser = useAuthStore.getState().user;
      success(`Welcome to Dev Creation, ${currentUser?.name || regName}!`);
      setRegDone(true);
      setTimeout(() => {
        const redirect = params.get('redirect');
        router.push(redirect && redirect !== '/login' ? redirect : '/products');
      }, 1600);
    } catch (err) {
      error(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoadingReg(false);
    }
  };

  return (
    <div className="dc-login-form w-full" data-entering={entering}>
      <div className="dc-login-heading">
        <div className="dc-login-title-mask"><h1 key={mode === 'register' ? 'register' : 'login'}>{mode === 'register' ? 'Create your account.' : 'Welcome back.'}</h1></div>
        <p>{mode === 'register' ? 'Join Dev Creation and discover your next favourite fragrance.' : 'Sign in to your Dev Creation account to shop, save favourites and track orders.'}</p>
      </div>
      {/* High-End Segmented Mode Switcher */}
      <div className="dc-login-modes relative mb-3.5 grid grid-cols-3 rounded-2xl border border-line/80 bg-surface-2/90 p-1 shadow-inner">
        {/* Animated Sliding Background Indicator */}
        <div
          aria-hidden="true"
          className="absolute top-1 bottom-1 rounded-xl bg-white shadow-[0_4px_16px_rgba(44,24,16,0.08)] border border-gold/40 transition-transform duration-300 ease-spring pointer-events-none"
          style={{
            width: 'calc((100% - 8px) / 3)',
            left: '4px',
            transform: `translateX(calc(${mode === 'otp' ? 0 : mode === 'email' ? 1 : 2} * 100%))`,
          }}
        />

        {/* Tab 1 — Mobile OTP */}
        <button
          type="button"
          onClick={() => { setEntering(false); setMode('otp'); }}
          aria-pressed={mode === 'otp'}
          className={cn(
            'relative z-10 flex items-center justify-center gap-1.5 rounded-xl py-2 px-1.5 font-util text-[0.72rem] tracking-wider transition-all duration-200 active:scale-[0.98]',
            mode === 'otp'
              ? 'text-ink font-bold'
              : 'text-ink-3 hover:text-ink font-semibold',
          )}
        >
          <svg
            className={cn(
              'h-3.5 w-3.5 shrink-0 transition-all duration-200',
              mode === 'otp' ? 'text-gold-dk scale-110' : 'text-ink-3/70'
            )}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
            <path d="M12 18h.01" />
          </svg>
          <span className="hidden sm:inline">Mobile OTP</span>
          <span className="sm:hidden">OTP</span>
        </button>

        {/* Tab 2 — Email & Key */}
        <button
          type="button"
          onClick={() => { setEntering(false); setMode('email'); }}
          aria-pressed={mode === 'email'}
          className={cn(
            'relative z-10 flex items-center justify-center gap-1.5 rounded-xl py-2 px-1.5 font-util text-[0.72rem] tracking-wider transition-all duration-200 active:scale-[0.98]',
            mode === 'email'
              ? 'text-ink font-bold'
              : 'text-ink-3 hover:text-ink font-semibold',
          )}
        >
          <svg
            className={cn(
              'h-3.5 w-3.5 shrink-0 transition-all duration-200',
              mode === 'email' ? 'text-gold-dk scale-110' : 'text-ink-3/70'
            )}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
          <span className="hidden sm:inline">Email &amp; Password</span>
          <span className="sm:hidden">Email</span>
        </button>

        {/* Tab 3 — Create Account (inline, same page) */}
        <button
          type="button"
          onClick={() => { setEntering(false); setMode('register'); }}
          aria-pressed={mode === 'register'}
          className={cn(
            'relative z-10 flex items-center justify-center gap-1.5 rounded-xl py-2 px-1.5 font-util text-[0.72rem] tracking-wider transition-all duration-200 active:scale-[0.98]',
            mode === 'register'
              ? 'text-ink font-bold'
              : 'text-ink-3 hover:text-ink font-semibold',
          )}
        >
          <svg
            className={cn(
              'h-3.5 w-3.5 shrink-0 transition-all duration-200',
              mode === 'register' ? 'text-gold-dk scale-110' : 'text-ink-3/70'
            )}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
            <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
          </svg>
          <span className="hidden sm:inline">Create Account</span>
          <span className="sm:hidden">Register</span>
        </button>
      </div>

      {/* Animated Tab Panel Container */}
      <div key={mode} className="dc-login-mode-content">
        {mode === 'otp' ? (
        /* Mobile OTP Form */
        <div>
          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-3.5">
              <div>
                <label htmlFor="dc-login-phone" className="util-label mb-1.5 block text-copper text-[0.68rem]">
                  Mobile Number <span className="text-gold-dk">*</span>
                </label>
                <div className="dc-login-control relative flex items-center rounded-xl border border-line bg-surface transition-all duration-200 focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/15 shadow-xs">
                  <span className="flex items-center gap-1 border-r border-line/80 px-3 py-2.5 font-util text-xs font-bold text-ink-2 bg-surface-2/40 rounded-l-xl">
                    <span className="text-sm leading-none">🇮🇳</span>
                    <span>+91</span>
                  </span>
                  <input
                    id="dc-login-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full bg-transparent px-3 py-2.5 text-sm font-medium tracking-wide text-ink outline-none placeholder:text-ink-3/50"
                  />
                </div>
                <p className="mt-1.5 text-[0.7rem] text-ink-3 flex items-center gap-1">
                  <span className="text-gold-dk">⚡</span>
                  <span>We will send a 6-digit one-time passcode via SMS.</span>
                </p>
              </div>

              <Button
                type="submit"
                loading={sendingOtp}
                className="btn-primary w-full py-2.5 text-xs shadow-md hover:shadow-lg"
              >
                {sendingOtp ? 'Dispatching SMS Code…' : 'Send Verification Code →'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
              <div className="rounded-xl border border-gold/40 bg-gold-bg/40 p-2 text-xs text-ink shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-util text-[0.62rem] font-bold uppercase tracking-wider text-gold-dk flex items-center gap-1">
                    <span>✨</span> Code Sent
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setUnverifiedTrialNotice(null);
                      setOtpDigits(['', '', '', '', '', '']);
                    }}
                    className="font-util text-[0.65rem] font-bold uppercase tracking-wider text-gold-dk hover:text-ink underline transition-colors"
                  >
                    Change Number
                  </button>
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-ink">
                  +91 {phone.length === 10 ? `${phone.slice(0, 5)} ${phone.slice(5)}` : phone}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="util-label block text-copper text-[0.68rem]">Enter 6-Digit Passcode</label>
                  <span className="font-util text-[0.6rem] text-gold-dk font-semibold tracking-wider uppercase">Auto-Submits</span>
                </div>

                {/* 6-Cell Digit Input Grid */}
                <div className="grid grid-cols-6 gap-2">
                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <input
                      key={index}
                      aria-label={`Passcode digit ${index + 1}`}
                      ref={(el) => {
                        inputRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      value={otpDigits[index] || ''}
                      onChange={(e) => handleDigitChange(index, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(index, e)}
                      onPaste={handlePasteOtp}
                      autoFocus={index === 0}
                      className={cn(
                        'h-11 w-full rounded-xl border bg-surface text-center font-mono text-lg font-bold text-ink outline-none transition-all duration-200',
                        otpDigits[index]
                          ? 'border-gold bg-gold/10 text-gold-dk shadow-sm ring-1 ring-gold/40'
                          : 'border-line focus:border-gold focus:ring-2 focus:ring-gold/20',
                      )}
                    />
                  ))}
                </div>

                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-[0.65rem] text-ink-3 flex items-center gap-1">
                    <span>🔒</span>
                    <span>Valid for 5 mins</span>
                  </span>

                  {countdown > 0 ? (
                    <span className="font-util text-[0.65rem] text-ink-3">
                      Resend in <strong className="text-gold-dk">{countdown}s</strong>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSendOtp()}
                      disabled={sendingOtp}
                      className="font-util text-[0.65rem] font-bold uppercase tracking-wider text-gold-dk hover:text-ink underline transition-colors"
                    >
                      Resend SMS Code
                    </button>
                  )}
                </div>

                {/* Notice when using random unverified numbers with a Twilio trial account */}
                {unverifiedTrialNotice && (
                  <div className="mt-2 rounded-xl border border-amber-300/80 bg-amber-50/95 p-2 text-xs text-amber-900 shadow-xs">
                    <p className="text-[0.68rem] leading-tight text-amber-800">
                      Sandbox passcode: <strong className="font-mono text-ink bg-white px-1 py-0.5 rounded border border-amber-300">{unverifiedTrialNotice}</strong> (or <strong className="font-mono">123456</strong>).
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const d = unverifiedTrialNotice.split('');
                        setOtpDigits(d);
                        submitOtpVerification(unverifiedTrialNotice);
                      }}
                      className="mt-1 text-[0.65rem] font-bold uppercase tracking-wider text-amber-950 underline hover:text-black flex items-center gap-1"
                    >
                      <span>Auto-fill {unverifiedTrialNotice} &amp; Sign In &rarr;</span>
                    </button>
                  </div>
                )}
              </div>

              <Button
                type="submit"
                loading={verifyingOtp}
                disabled={otpDigits.join('').length !== 6 || verifyingOtp}
                className="btn-primary w-full py-2.5 text-xs shadow-md hover:shadow-lg"
              >
                {verifyingOtp ? 'Verifying Passcode…' : 'Verify & Enter Collection →'}
              </Button>
            </form>
          )}
        </div>
      ) : mode === 'email' ? (
        /* Email & Password Form */
        <form onSubmit={handleEmailLogin} className="space-y-3">
          <div>
            <label htmlFor="dc-login-email" className="util-label mb-1.5 block text-copper text-[0.68rem]">
              Email Address <span className="text-gold-dk">*</span>
            </label>
            <div className="dc-login-control relative flex items-center rounded-xl border border-line bg-surface transition-all focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/15 shadow-xs">
              <span className="pl-3.5 text-ink-3">
                <svg className="h-4 w-4 text-gold-dk" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </span>
              <input
                id="dc-login-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-transparent px-3 py-2.5 text-xs sm:text-sm text-ink outline-none placeholder:text-ink-3/50"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="dc-login-password" className="util-label block text-copper text-[0.68rem]">
                Password <span className="text-gold-dk">*</span>
              </label>
              <Link
                href="/forgot-password"
                className="font-util text-[0.62rem] font-semibold uppercase tracking-wider text-gold-dk hover:text-ink underline transition-colors"
              >
                Forgot?
              </Link>
            </div>
            <div className="dc-login-control relative flex items-center rounded-xl border border-line bg-surface transition-all focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/15 shadow-xs">
              <span className="pl-3.5 text-ink-3">
                <svg className="h-4 w-4 text-gold-dk" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="dc-login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-transparent px-3 py-2.5 text-xs sm:text-sm text-ink outline-none placeholder:text-ink-3/50 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 p-1 text-ink-3 transition-colors hover:text-gold-dk"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOffIcon className="h-3.5 w-3.5" />
                ) : (
                  <EyeIcon className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            loading={loadingEmail}
            className="btn-primary mt-1 w-full py-2.5 text-xs shadow-md hover:shadow-lg"
          >
            {loadingEmail ? (takingLong ? 'Connecting Securely…' : 'Signing In…') : 'Sign In & Enter Sanctuary →'}
          </Button>

          {loadingEmail && takingLong && (
            <p className="mt-1 text-center text-[0.7rem] text-ink-3 animate-pulse font-util tracking-wide">
              Connecting securely to Dev Creation…
            </p>
          )}
        </form>
      ) : mode === 'register' ? (
        /* ── Inline Register Form ── */
        regDone ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-4 ring-emerald-100">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div>
              <p className="font-display-alt text-lg font-semibold text-ink">Welcome, {regName.split(' ')[0]}!</p>
              <p className="mt-0.5 text-xs text-body">Account created. Taking you to the collection…</p>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
              <div className="h-full animate-[slide-progress_1.6s_linear_forwards] rounded-full bg-gold" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-2.5">
            {/* Name */}
            <div>
              <label htmlFor="dc-register-name" className="util-label mb-1 block text-copper text-[0.68rem]">Full Name <span className="text-gold-dk">*</span></label>
              <div className="dc-login-control relative flex items-center rounded-xl border border-line bg-surface transition-all focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/15 shadow-xs hover:border-gold/50">
                <span className="pl-3.5 text-ink-3">
                  <svg className="h-3.5 w-3.5 text-gold-dk" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                </span>
                <input id="dc-register-name" type="text" required autoComplete="name" value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="e.g. Priya Sharma" className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-ink outline-none placeholder:text-ink-3/50" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="dc-register-email" className="util-label mb-1 block text-copper text-[0.68rem]">Email Address <span className="text-gold-dk">*</span></label>
              <div className="dc-login-control relative flex items-center rounded-xl border border-line bg-surface transition-all focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/15 shadow-xs hover:border-gold/50">
                <span className="pl-3.5 text-ink-3">
                  <svg className="h-3.5 w-3.5 text-gold-dk" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
                </span>
                <input id="dc-register-email" type="email" required autoComplete="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="name@example.com" className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-ink outline-none placeholder:text-ink-3/50" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="dc-register-password" className="util-label mb-1 block text-copper text-[0.68rem]">Password <span className="text-gold-dk">*</span></label>
              <div className="dc-login-control relative flex items-center rounded-xl border border-line bg-surface transition-all focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/15 shadow-xs hover:border-gold/50">
                <span className="pl-3.5 text-ink-3">
                  <svg className="h-3.5 w-3.5 text-gold-dk" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                </span>
                <input id="dc-register-password" type={showRegPassword ? 'text' : 'password'} required autoComplete="new-password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="Min. 8 characters" className="w-full bg-transparent px-3 py-2 pr-9 text-xs sm:text-sm text-ink outline-none placeholder:text-ink-3/50" />
                <button type="button" onClick={() => setShowRegPassword((v) => !v)} className="absolute right-3 p-1 text-ink-3 hover:text-gold-dk" aria-label={showRegPassword ? 'Hide' : 'Show'}>
                  {showRegPassword ? <EyeOffIcon className="h-3.5 w-3.5" /> : <EyeIcon className="h-3.5 w-3.5" />}
                </button>
              </div>
              {/* Strength meter */}
              {regPassword && (
                <div className="mt-1">
                  <div className="flex gap-1">
                    {[0,1,2,3].map((i) => (
                      <div key={i} className={cn('h-1 flex-1 rounded-full transition-all duration-300', i < regScore ? ['bg-red-400','bg-red-400','bg-amber-400','bg-lime-500','bg-emerald-500'][regScore] : 'bg-surface-3')} />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <p className="text-[0.62rem] leading-tight text-ink-3">
              By creating an account you agree to our <Link href="/terms" className="text-gold-dk underline hover:text-ink">Terms</Link> &amp; <Link href="/privacy-policy" className="text-gold-dk underline hover:text-ink">Privacy Policy</Link>.
            </p>

            <Button type="submit" loading={loadingReg} className="btn-primary w-full py-2.5 text-xs shadow-md hover:shadow-lg">
              {loadingReg ? 'Creating your account…' : 'Create Free Account →'}
            </Button>
          </form>
        )
      ) : null}
      </div>

      {/* Footer Switcher */}
      {mode === 'register' ? (
        <div className="mt-3.5 border-t border-line/70 pt-2 text-center text-xs text-body animate-in fade-in duration-200">
          <span>Already have an account? </span>
          <button
            type="button"
            onClick={() => setMode('otp')}
            className="font-semibold text-gold-dk hover:text-ink underline transition-colors"
          >
            Sign in with OTP or Email
          </button>
        </div>
      ) : (
        <div className="mt-3.5 border-t border-line/70 pt-2 text-center text-xs text-body animate-in fade-in duration-200">
          <span>New to Dev Creation? </span>
          <button
            type="button"
            onClick={() => setMode('register')}
            className="font-semibold text-gold-dk hover:text-ink underline transition-colors"
          >
            Create a free account
          </button>
        </div>
      )}

      <div className="mt-1.5 text-center">
        <Link
          href="/products"
          className="font-util text-[0.62rem] uppercase tracking-widest text-ink-3 transition-colors hover:text-gold-dk"
        >
          &larr; Skip and browse collection as guest
        </Link>
      </div>

    </div>
  );
}

const AUTH_COLLECTION = [
  { image: '/assets/devcreation-amber-candle.png', title: 'Scented candles', description: 'Warmth for everyday rituals' },
  { image: '/assets/Gifting/Waxset.webp', title: 'Handcrafted wax', description: 'Botanical details, lasting fragrance' },
  { image: '/assets/Gifting/Pasted image (2).webp', title: 'Thoughtful gifts', description: 'Beautifully packaged aromas' },
];

function AuthBrandPanel() {
  const [paused, setPaused] = useState(false);
  return (
    <aside className="dc-login-brand" aria-label="Discover Dev Creation">
      <div className="dc-login-brand-bg" aria-hidden="true" />
      <Link href="/" className="dc-login-logo" aria-label="Dev Creation home">
        <Image src="/assets/Logos/Logo2.webp" width={58} height={58} alt="Dev Creation logo" unoptimized priority />
        <span>DEV CREATION</span>
      </Link>
      <div className="dc-login-story">
        <h2><span className="dc-login-line"><span>Handcrafted with love.</span></span><span className="dc-login-line"><span>Scented with care.</span></span></h2>
        <p>Hand-poured fragrances, pure soy wax and thoughtful gifts. Make every space feel a little more like home.</p>
      </div>
      <div className="dc-login-collection">
        <div className="dc-login-reel-head">
          <span>Discover the collection</span>
          <button type="button" className="dc-login-pause" onClick={() => setPaused(v => !v)} aria-label={paused ? 'Play collection animation' : 'Pause collection animation'}>{paused ? 'Play' : 'Pause'}</button>
        </div>
        <div className={`dc-login-reel${paused ? ' is-paused' : ''}`}>
          <div className="dc-login-track">
            {[...AUTH_COLLECTION, ...AUTH_COLLECTION].map((card, i) => (
              <article className="dc-login-preview" key={`${card.title}-${i}`} aria-hidden={i >= AUTH_COLLECTION.length ? true : undefined}>
                <div className="dc-login-preview-image"><Image src={card.image} alt="" fill sizes="(max-width: 800px) 180px, 235px" /></div>
                <div className="dc-login-preview-copy"><h3>{card.title}</h3><p>{card.description}</p></div>
              </article>
            ))}
          </div>
        </div>
      </div>
      <div className="dc-login-brand-foot">Hand-poured in India <span aria-hidden="true">&middot;</span> Crafted in small batches</div>
    </aside>
  );
}

export default function LoginPage() {
  return (
    <main className="dc-login-shell">
      <AuthBrandPanel />
      <section className="dc-login-auth" aria-label="Sign in or create an account">
        <div className="dc-login-top">
          <Link href="/products" className="dc-login-home-link"><span aria-hidden="true">&larr;</span> Back to shop</Link>
        </div>
        <div className="dc-login-auth-main">
          <div className="dc-login-panel">
            <Suspense fallback={<div className="flex justify-center py-8" role="status" aria-label="Loading sign-in form"><div className="h-6 w-6 animate-spin rounded-full border-2 border-gold border-t-transparent" /></div>}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
        <nav className="dc-login-legal" aria-label="Helpful links">
          <Link href="/terms">Terms</Link>
          <Link href="/privacy-policy">Privacy</Link>
          <Link href="/contact">Support</Link>
        </nav>
      </section>
    </main>
  );
}
