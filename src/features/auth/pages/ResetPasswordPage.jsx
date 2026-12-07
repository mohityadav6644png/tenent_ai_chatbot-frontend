import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { mapApiError } from '../../../api/errorMapper.js';
import { ROUTES } from '../../../app/routes.constants.js';
import { Button } from '../../../shared/components/Button.jsx';
import { ErrorBanner } from '../../../shared/components/ErrorBanner.jsx';
import { TextField } from '../../../shared/components/TextField.jsx';
import * as authService from '../services/auth.service.js';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const queryToken = (searchParams.get('token') || '').trim();

  const [manualToken, setManualToken] = useState(queryToken);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = queryToken || manualToken.trim();

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);
    setSuccessMessage(null);

    const errors = {};
    if (!token) {
      errors.token = 'Reset token is required.';
    }
    if (password.length < 10) {
      errors.password = 'Password must be at least 10 characters long.';
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const res = await authService.resetPassword({ token, password });
      setSuccessMessage(res.message || 'Password reset successfully. Please login with your new password.');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      let msg = err?.message && !(err instanceof TypeError) ? err.message : mapApiError(err);
      if (token && msg.includes(token)) {
        msg = msg.replace(token, '[token]');
      }
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="login-card" aria-labelledby="reset-password-title">
      <h1 className="login-card__title" id="reset-password-title">Reset your password</h1>
      <p className="login-card__subtitle">
        Choose a new password (at least 10 characters) for your account.
      </p>

      {submitError && <ErrorBanner>{submitError}</ErrorBanner>}
      {successMessage && (
        <div className="auth-success-banner" role="status">
          <p style={{ margin: 0 }}>{successMessage}</p>
          <p style={{ margin: '0.5rem 0 0' }}>
            <Link to={ROUTES.LOGIN}>Sign in with your new password</Link>
          </p>
        </div>
      )}

      {!successMessage && (
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="login-form__fields">
            {!queryToken && (
              <TextField
                id="reset-token"
                label="Reset token"
                type="text"
                autoComplete="off"
                required
                value={manualToken}
                onChange={(e) => {
                  setManualToken(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, token: undefined }));
                }}
                error={fieldErrors.token}
                disabled={isSubmitting}
              />
            )}
            <TextField
              id="reset-password"
              label="New password"
              type="password"
              autoComplete="new-password"
              required
              minLength={10}
              maxLength={128}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              error={fieldErrors.password}
              disabled={isSubmitting}
            />
            <TextField
              id="reset-confirm-password"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              required
              minLength={10}
              maxLength={128}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }}
              error={fieldErrors.confirmPassword}
              disabled={isSubmitting}
            />
          </div>
          <Button className="login-form__submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Resetting password...' : 'Reset password'}
          </Button>
          <footer className="login-form__footer">
            <Link to={ROUTES.FORGOT_PASSWORD}>Request a new link</Link>
            <Link to={ROUTES.LOGIN}>Back to sign in</Link>
          </footer>
        </form>
      )}
    </section>
  );
}
