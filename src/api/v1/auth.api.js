import { httpRequest } from '../httpClient.js';
import {
  acceptInviteRequestSchema,
  authLoginRequestSchema,
  forgotPasswordRequestSchema,
  resendVerificationRequestSchema,
  resetPasswordRequestSchema,
  verifyEmailRequestSchema,
} from './schemas/auth.schema.js';

export const login = (credentials) => {
  const body = authLoginRequestSchema.parse(credentials);
  return httpRequest('/v1/auth/login', { method: 'POST', body });
};

export const demoLoginRequest = (role) => (
  httpRequest('/v1/auth/demo-login', { method: 'POST', body: { role } })
);

export const acceptInviteRequest = (payload) => {
  const body = acceptInviteRequestSchema.parse(payload);
  return httpRequest('/api/v1/auth/accept-invite', { method: 'POST', body });
};

export const forgotPasswordRequest = (payload) => {
  const body = forgotPasswordRequestSchema.parse(payload);
  return httpRequest('/v1/auth/forgot-password', { method: 'POST', body });
};

export const resetPasswordRequest = (payload) => {
  const body = resetPasswordRequestSchema.parse(payload);
  return httpRequest('/v1/auth/reset-password', { method: 'POST', body });
};

export const verifyEmailRequest = (payload) => {
  const body = verifyEmailRequestSchema.parse(payload);
  return httpRequest('/v1/auth/verify-email', { method: 'POST', body });
};

export const resendVerificationRequest = (payload) => {
  const body = resendVerificationRequestSchema.parse(payload);
  return httpRequest('/v1/auth/resend-verification', { method: 'POST', body });
};

export const currentUserRequest = () => httpRequest('/v1/auth/me');

export const logoutRequest = () => httpRequest('/v1/auth/logout', { method: 'POST' });
