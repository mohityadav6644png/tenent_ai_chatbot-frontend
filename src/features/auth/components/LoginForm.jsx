import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getHealth } from '../../../api/v1/health.api.js';
import { ROUTES } from '../../../app/routes.constants.js';
import { DEMO_MODE } from '../../../config/env.js';
import { Button } from '../../../shared/components/Button.jsx';
import { TextField } from '../../../shared/components/TextField.jsx';
import { useLoginForm } from '../hooks/useLoginForm.js';

const DEMO_ROLES = [
  {
    role: 'employee',
    title: 'Company User',
    description: 'Chat, conversation history & profile',
  },
  {
    role: 'company_admin',
    title: 'Company Admin',
    description: 'CSV upload, file connections & reports',
  },
  {
    role: 'super_admin',
    title: 'Platform Admin',
    description: 'Tenants, system health & audit log',
  },
];

export function LoginForm() {
  const {
    email,
    password,
    fieldErrors,
    emailRef,
    passwordRef,
    login,
    activeDemoRole,
    isSubmitting,
    handleSubmit,
    handleDemoLogin,
    updateEmail,
    updatePassword,
    loginError,
  } = useLoginForm();

  const [isWakingUp, setIsWakingUp] = useState(false);
  const [serverDemoMode, setServerDemoMode] = useState(true);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) setIsWakingUp(true);
    }, 1500);

    Promise.resolve(getHealth())
      .then((res) => {
        if (!active) return;
        if (typeof res?.demo_mode === 'boolean') {
          setServerDemoMode(res.demo_mode);
        }
      })
      .catch(() => {})
      .finally(() => {
        window.clearTimeout(timer);
        if (active) setIsWakingUp(false);
      });

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const showDemoAccess = DEMO_MODE && serverDemoMode;

  return (
    <section className="login-card" aria-labelledby="login-title">
      <h1 className="login-card__title" id="login-title">Sign in</h1>
      <p className="login-card__subtitle">Ask questions about your company data.</p>

      {isWakingUp && (
        <p className="login-wakeup-banner" role="status">
          Waking up backend server (free-tier cold start may take a few seconds)...
        </p>
      )}

      <form className="login-form" onSubmit={handleSubmit} noValidate>
        <div className="login-form__fields">
          <TextField
            inputRef={emailRef}
            id="work-email"
            label="Work email"
            type="email"
            autoComplete="username"
            maxLength={254}
            required
            value={email}
            onChange={updateEmail}
            error={fieldErrors.email}
            disabled={isSubmitting}
          />
          <TextField
            inputRef={passwordRef}
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            maxLength={128}
            required
            value={password}
            onChange={updatePassword}
            error={fieldErrors.password}
            disabled={isSubmitting}
          />
        </div>
        {loginError && (
          <p className="login-form__error" role="alert">{loginError}</p>
        )}
        <Button className="login-form__submit" type="submit" disabled={isSubmitting}>
          {login.isPending ? 'Signing in...' : 'Sign in'}
        </Button>
        <footer className="login-form__footer">
          <Link to={ROUTES.FORGOT_PASSWORD}>Forgot password?</Link>
          <Link to={ROUTES.VERIFY_EMAIL}>Verify email</Link>
          <span>Invite-only access</span>
        </footer>
      </form>

      {showDemoAccess && (
        <section className="demo-login-panel" aria-label="Quick Demo Access">
          <div className="demo-login-panel__header">
            <h2>Quick Demo Access</h2>
            <p>One-click sign-in with pre-seeded Acme Traders data — no registration needed.</p>
          </div>
          <div className="demo-login-grid">
            {DEMO_ROLES.map(({ role, title, description }) => {
              const isRoleLoading = activeDemoRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  className="demo-login-button"
                  disabled={isSubmitting}
                  onClick={() => void handleDemoLogin(role)}
                >
                  <span className="demo-login-button__title">
                    {isRoleLoading ? 'Signing in...' : title}
                  </span>
                  <span className="demo-login-button__desc">{description}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </section>
  );
}
