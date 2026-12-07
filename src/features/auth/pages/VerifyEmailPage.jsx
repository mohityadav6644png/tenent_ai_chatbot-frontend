import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { mapApiError } from '../../../api/errorMapper.js';
import { resendVerificationRequestSchema } from '../../../api/v1/schemas/auth.schema.js';
import { ROUTES } from '../../../app/routes.constants.js';
import { Button } from '../../../shared/components/Button.jsx';
import { ErrorBanner } from '../../../shared/components/ErrorBanner.jsx';
import { TextField } from '../../../shared/components/TextField.jsx';
import * as authService from '../services/auth.service.js';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = (searchParams.get('token') || '').trim();
  const verifiedTokenRef = useRef('');

  const [verifyState, setVerifyState] = useState({
    status: token ? 'loading' : 'idle',
    message: '',
  });

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState(undefined);
  const [resendError, setResendError] = useState(null);
  const [resendSuccess, setResendSuccess] = useState(null);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (!token || verifiedTokenRef.current === token) return;
    verifiedTokenRef.current = token;

    let active = true;
    setVerifyState({ status: 'loading', message: 'Verifying your email address...' });

    authService
      .verifyEmail({ token })
      .then((res) => {
        if (!active) return;
        setVerifyState({
          status: 'success',
          message: res.message || 'Email has been successfully verified!',
        });
      })
      .catch((err) => {
        if (!active) return;
        let msg = err?.message && !(err instanceof TypeError) ? err.message : mapApiError(err);
        if (token && msg.includes(token)) {
          msg = msg.replace(token, '[token]');
        }
        setVerifyState({
          status: 'error',
          message: msg || 'Invalid or expired verification token.',
        });
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleResend(event) {
    event.preventDefault();
    setResendError(null);
    setResendSuccess(null);

    const parsed = resendVerificationRequestSchema.safeParse({ email });
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message || 'Enter a valid work email.');
      return;
    }

    setEmailError(undefined);
    setIsResending(true);
    try {
      const res = await authService.resendVerification(parsed.data);
      setResendSuccess(res.message || 'Verification email sent successfully.');
    } catch (err) {
      setResendError(err?.message && !(err instanceof TypeError) ? err.message : mapApiError(err));
    } finally {
      setIsResending(false);
    }
  }

  return (
    <section className="login-card" aria-labelledby="verify-email-title">
      <h1 className="login-card__title" id="verify-email-title">Verify your email</h1>
      <p className="login-card__subtitle">
        Confirm your email address or request a new verification link.
      </p>

      {verifyState.status === 'loading' && (
        <p className="login-wakeup-banner" role="status">{verifyState.message}</p>
      )}
      {verifyState.status === 'success' && (
        <div className="auth-success-banner" role="status">
          <p style={{ margin: 0 }}>{verifyState.message}</p>
          <p style={{ margin: '0.5rem 0 0' }}>
            <Link to={ROUTES.LOGIN}>Continue to sign in</Link>
          </p>
        </div>
      )}
      {verifyState.status === 'error' && (
        <div style={{ marginTop: '1rem' }}>
          <ErrorBanner>{verifyState.message}</ErrorBanner>
        </div>
      )}

      {verifyState.status !== 'success' && (
        <form className="login-form" onSubmit={handleResend} noValidate>
          <div className="login-form__fields">
            <TextField
              id="verify-resend-email"
              label="Work email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError(undefined);
              }}
              error={emailError}
              disabled={isResending}
            />
          </div>
          {resendError && <ErrorBanner>{resendError}</ErrorBanner>}
          {resendSuccess && (
            <div className="auth-success-banner" role="status">
              {resendSuccess}
            </div>
          )}
          <Button className="login-form__submit" type="submit" disabled={isResending}>
            {isResending ? 'Sending verification email...' : 'Resend verification email'}
          </Button>
          <footer className="login-form__footer">
            <Link to={ROUTES.LOGIN}>Back to sign in</Link>
            <Link to={ROUTES.FORGOT_PASSWORD}>Forgot password?</Link>
          </footer>
        </form>
      )}
    </section>
  );
}
