import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ForgotPasswordPage } from '../../src/features/auth/pages/ForgotPasswordPage.jsx';
import { ResetPasswordPage } from '../../src/features/auth/pages/ResetPasswordPage.jsx';
import { VerifyEmailPage } from '../../src/features/auth/pages/VerifyEmailPage.jsx';
import {
  forgotPasswordRequest,
  resendVerificationRequest,
  resetPasswordRequest,
  verifyEmailRequest,
} from '../../src/api/v1/auth.api.js';

vi.mock('../../src/api/v1/auth.api.js', () => ({
  login: vi.fn(),
  demoLoginRequest: vi.fn(),
  acceptInviteRequest: vi.fn(),
  currentUserRequest: vi.fn(),
  logoutRequest: vi.fn(),
  forgotPasswordRequest: vi.fn(),
  resetPasswordRequest: vi.fn(),
  verifyEmailRequest: vi.fn(),
  resendVerificationRequest: vi.fn(),
}));

describe('Auth self-service pages', () => {
  beforeEach(() => vi.clearAllMocks());

  it('ForgotPasswordPage validates email and calls forgotPasswordRequest', async () => {
    forgotPasswordRequest.mockResolvedValue({
      message: 'If the email exists, a password reset link has been sent.',
      success: true,
    });

    render(
      <MemoryRouter initialEntries={['/forgot-password']}>
        <Routes>
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));
    expect(await screen.findByText('Enter a valid work email.')).toBeInTheDocument();
    expect(forgotPasswordRequest).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Work email'), {
      target: { value: 'asha@acme.in' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(
      await screen.findByText('If the email exists, a password reset link has been sent.'),
    ).toBeInTheDocument();
    expect(forgotPasswordRequest).toHaveBeenCalledWith({ email: 'asha@acme.in' });
  });

  it('ResetPasswordPage validates password match and submits token + new password', async () => {
    resetPasswordRequest.mockResolvedValue({
      message: 'Password reset successfully. Please login with your new password.',
      success: true,
    });

    render(
      <MemoryRouter initialEntries={['/reset-password?token=demo_reset_token_123']}>
        <Routes>
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'NewSecurePass123!' },
    });
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'Mismatch123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reset password' }));
    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument();
    expect(resetPasswordRequest).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'NewSecurePass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reset password' }));

    expect(
      await screen.findByText('Password reset successfully. Please login with your new password.'),
    ).toBeInTheDocument();
    expect(resetPasswordRequest).toHaveBeenCalledWith({
      token: 'demo_reset_token_123',
      password: 'NewSecurePass123!',
    });
  });

  it('VerifyEmailPage verifies token from URL and supports resending verification', async () => {
    verifyEmailRequest.mockResolvedValue({
      message: 'Email has been successfully verified!',
      success: true,
    });

    render(
      <MemoryRouter initialEntries={['/verify-email?token=verify_tok_1']}>
        <Routes>
          <Route path="/verify-email" element={<VerifyEmailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(verifyEmailRequest).toHaveBeenCalledWith({ token: 'verify_tok_1' });
    });
    expect(await screen.findByText('Email has been successfully verified!')).toBeInTheDocument();
  });

  it('VerifyEmailPage resends verification email when no token is in URL', async () => {
    resendVerificationRequest.mockResolvedValue({
      message: 'Verification email sent successfully',
      success: true,
    });

    render(
      <MemoryRouter initialEntries={['/verify-email']}>
        <Routes>
          <Route path="/verify-email" element={<VerifyEmailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Work email'), {
      target: { value: 'employee@acme.in' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Resend verification email' }));

    expect(await screen.findByText('Verification email sent successfully')).toBeInTheDocument();
    expect(resendVerificationRequest).toHaveBeenCalledWith({ email: 'employee@acme.in' });
  });
});
