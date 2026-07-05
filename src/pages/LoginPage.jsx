import React, { useEffect, useRef, useState } from 'react';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { ArrowRight, Loader2, ShieldCheck, RefreshCw } from 'lucide-react';
import { auth } from '../config/firebase';
import { authApi, ApiError, getErrorMessage } from '../lib/api';

const STEPS = { PHONE: 1, OTP: 2 };

const sanitizePhone = (v) => v.replace(/\D/g, '').slice(0, 10);
const sanitizeOtp = (v) => v.replace(/\D/g, '').slice(0, 6);
const sanitizeCode = (v) => v.slice(0, 60);

export default function LoginPage({ onSuccess }) {
  const [step, setStep] = useState(STEPS.PHONE);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);

  const confirmationRef = useRef(null);
  const recaptchaRef = useRef(null);
  const cooldownRef = useRef(null);

  useEffect(() => () => {
    clearInterval(cooldownRef.current);
    recaptchaRef.current?.clear();
  }, []);

  const startCooldown = (seconds = 60) => {
    setOtpCooldown(seconds);
    clearInterval(cooldownRef.current);
    cooldownRef.current = setInterval(() => {
      setOtpCooldown((prev) => {
        if (prev <= 1) { clearInterval(cooldownRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const ensureRecaptcha = async () => {
    if (recaptchaRef.current) return recaptchaRef.current;
    const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
    await verifier.render();
    recaptchaRef.current = verifier;
    return verifier;
  };

  const resetRecaptcha = () => {
    recaptchaRef.current?.clear();
    recaptchaRef.current = null;
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!/^\d{10}$/.test(phone)) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (!adminCode.trim()) {
      setError('Admin code is required.');
      return;
    }

    setBusy(true);
    try {
      const verifier = await ensureRecaptcha();
      confirmationRef.current = await signInWithPhoneNumber(auth, `+91${phone}`, verifier);
      setStep(STEPS.OTP);
      setInfo('OTP sent to +91' + phone);
      startCooldown(60);
    } catch (err) {
      resetRecaptcha();
      setError(mapFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit OTP.');
      return;
    }
    if (!confirmationRef.current) {
      setError('Session expired. Please go back and resend OTP.');
      return;
    }

    setBusy(true);
    try {
      const result = await confirmationRef.current.confirm(otp);
      const idToken = await result.user.getIdToken();

      const response = await authApi.firebaseLogin({
        idToken,
        userType: 'admin',
        adminCode: adminCode.trim(),
      });

      const data = response?.data || response;
      const tokens = data?.tokens || data;
      const user = data?.user || null;

      if (!tokens?.accessToken) throw new ApiError('Login failed — no token received.', 500);
      if (user?.userType !== 'admin') throw new ApiError('This account does not have admin access.', 403);

      onSuccess(tokens.accessToken, tokens.refreshToken, user);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    if (otpCooldown > 0 || busy) return;
    setOtp('');
    setError('');
    setInfo('');
    setBusy(true);
    resetRecaptcha();
    try {
      const verifier = await ensureRecaptcha();
      confirmationRef.current = await signInWithPhoneNumber(auth, `+91${phone}`, verifier);
      setInfo('OTP resent.');
      startCooldown(60);
    } catch (err) {
      setError(mapFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-root">
      <div className="login-card">
        <div className="login-brand">
          <ShieldCheck size={32} strokeWidth={1.5} />
          <h1>SellYourScrap</h1>
          <p>Admin Panel</p>
        </div>

        {step === STEPS.PHONE && (
          <form className="login-form" onSubmit={handleSendOtp} autoComplete="off">
            <h2>Sign in</h2>
            <p className="login-hint">OTP will be sent to your registered admin number.</p>

            <label className="field-label">Mobile number</label>
            <div className="phone-grid">
              <span className="phone-prefix">+91</span>
              <input
                className="input"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                value={phone}
                autoComplete="off"
                onChange={(e) => { setPhone(sanitizePhone(e.target.value)); setError(''); }}
              />
            </div>

            <label className="field-label">Admin code</label>
            <input
              className="input"
              type="password"
              maxLength={60}
              placeholder="Enter admin code"
              value={adminCode}
              autoComplete="new-password"
              onChange={(e) => { setAdminCode(sanitizeCode(e.target.value)); setError(''); }}
            />

            {error && <p className="form-error">{error}</p>}
            {info && <p className="form-info">{info}</p>}

            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? <><Loader2 size={16} className="spin" /> Sending…</> : <>Send OTP <ArrowRight size={16} /></>}
            </button>
          </form>
        )}

        {step === STEPS.OTP && (
          <form className="login-form" onSubmit={handleVerifyOtp} autoComplete="off">
            <h2>Enter OTP</h2>
            <p className="login-hint">Sent to +91{phone}</p>

            <label className="field-label">6-digit OTP</label>
            <input
              className="input input-otp"
              type="tel"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              value={otp}
              autoFocus
              onChange={(e) => { setOtp(sanitizeOtp(e.target.value)); setError(''); }}
            />

            {error && <p className="form-error">{error}</p>}
            {info && <p className="form-info">{info}</p>}

            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? <><Loader2 size={16} className="spin" /> Verifying…</> : <>Verify OTP <ArrowRight size={16} /></>}
            </button>

            <div className="otp-footer">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => { setStep(STEPS.PHONE); setOtp(''); setError(''); setInfo(''); resetRecaptcha(); }}
              >
                <RefreshCw size={14} /> Change number
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={otpCooldown > 0 || busy}
                onClick={handleResend}
              >
                {otpCooldown > 0 ? `Resend in ${otpCooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

const mapFirebaseError = (err) => {
  switch (err?.code) {
    case 'auth/invalid-phone-number': return 'Invalid phone number.';
    case 'auth/too-many-requests': return 'Too many attempts. Please wait and try again.';
    case 'auth/captcha-check-failed': return 'reCAPTCHA failed. Please try again.';
    case 'auth/unauthorized-domain': return 'This domain is not authorised in Firebase.';
    case 'auth/code-expired': return 'OTP expired. Please resend.';
    case 'auth/invalid-verification-code': return 'Incorrect OTP. Please try again.';
    default: return err?.message || 'Firebase authentication failed.';
  }
};
