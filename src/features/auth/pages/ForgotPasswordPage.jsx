import { useState } from 'react';
import { Link } from 'react-router-dom';
import { mapApiError } from '../../../api/errorMapper.js';
import { forgotPasswordRequestSchema } from '../../../api/v1/schemas/auth.schema.js';
import { ROUTES } from '../../../app/routes.constants.js';
import { Button } from '../../../shared/components/Button.jsx';
import { ErrorBanner } from '../../../shared/components/ErrorBanner.jsx';
import { TextField } from '../../../shared/components/TextField.jsx';
import * as authService from '../services/auth.service.js';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState(undefined);
  const [submitError, setSubmitError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);
    setSuccessMessage(null);

    const parsed = forgotPasswordRequestSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message || 'Enter a valid work email.');
      return;
    }

    setFieldError(undefined);
    setIsSubmitting(true);
    try {
      const res = await authService.forgotPassword(parsed.data);
      setSuccessMessage(res.message || 'If the email exists, a password reset link has been sent.');
    } catch (err) {
      setSubmitError(err?.message && !(err instanceof TypeError) ? err.message : mapApiError(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="login-card" aria-labelledby="forgot-password-title">
      <h1 className="login-card__title" id="forgot-password-title">Forgot password?</h1>
      <p className="login-card__subtitle">
        Enter your work email and we will send you a link to reset your password.
      </p>

      {submitError && <ErrorBanner>{submitError}</ErrorBanner>}
      {successMessage && (
        <div className="auth-success-banner" role="status">
          {successMessage}
        </div>
      )}

      <form className="login-form" onSubmit={handleSubmit} noValidate>
        <div className="login-form__fields">
          <TextField
            id="forgot-email"
            label="Work email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldError(undefined);
            }}
            error={fieldError}
            disabled={isSubmitting}
          />
        </div>
        <Button className="login-form__submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending reset link...' : 'Send reset link'}
        </Button>
        <footer className="login-form__footer">
          <Link to={ROUTES.LOGIN}>Back to sign in</Link>
        </footer>
      </form>
    </section>
  );
}
