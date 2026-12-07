import { useRef, useState } from 'react';
import { mapLoginError } from '../../../api/errorMapper.js';
import { authLoginRequestSchema } from '../../../api/v1/schemas/auth.schema.js';
import { useDemoLogin, useLogin } from './useLogin.js';

export function useLoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [activeDemoRole, setActiveDemoRole] = useState(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const login = useLogin();
  const demoLogin = useDemoLogin();

  async function handleSubmit(event) {
    event.preventDefault();
    login.reset();
    demoLogin.reset();
    const result = authLoginRequestSchema.safeParse({ email, password });

    if (!result.success) {
      const errors = Object.fromEntries(
        result.error.issues.map((issue) => [issue.path[0], issue.message]),
      );
      setFieldErrors(errors);
      (errors.email ? emailRef : passwordRef).current?.focus();
      return;
    }

    setFieldErrors({});
    try {
      await login.mutateAsync(result.data);
    } catch {
      setPassword('');
      passwordRef.current?.focus();
    }
  }

  async function handleDemoLogin(role) {
    login.reset();
    demoLogin.reset();
    setFieldErrors({});
    setActiveDemoRole(role);
    try {
      await demoLogin.mutateAsync(role);
    } finally {
      setActiveDemoRole(null);
    }
  }

  function updateEmail(event) {
    setEmail(event.target.value);
    setFieldErrors((errors) => ({ ...errors, email: undefined }));
    if (login.isError) login.reset();
    if (demoLogin.isError) demoLogin.reset();
  }

  function updatePassword(event) {
    setPassword(event.target.value);
    setFieldErrors((errors) => ({ ...errors, password: undefined }));
    if (login.isError) login.reset();
    if (demoLogin.isError) demoLogin.reset();
  }

  const activeError = login.isError ? login.error : (demoLogin.isError ? demoLogin.error : null);

  return {
    email,
    password,
    fieldErrors,
    emailRef,
    passwordRef,
    login,
    demoLogin,
    activeDemoRole,
    isSubmitting: login.isPending || demoLogin.isPending,
    handleSubmit,
    handleDemoLogin,
    updateEmail,
    updatePassword,
    loginError: activeError ? mapLoginError(activeError) : null,
  };
}
