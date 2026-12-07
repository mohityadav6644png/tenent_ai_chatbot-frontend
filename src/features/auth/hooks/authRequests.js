import {
  acceptInviteResponseSchema,
  authLoginResponseSchema,
  authMessageResponseSchema,
  authUserSchema,
} from '../../../api/v1/schemas/auth.schema.js';
import {
  acceptInviteRequest,
  currentUserRequest,
  demoLoginRequest,
  forgotPasswordRequest,
  login as loginRequest,
  logoutRequest,
  resendVerificationRequest,
  resetPasswordRequest,
  verifyEmailRequest,
} from '../../../api/v1/auth.api.js';
import { clearAuthToken, setAuthToken } from '../../../api/httpClient.js';
import {
  DEMO_CREDENTIALS,
  DEMO_USER,
  DEMO_SUPER_ADMIN_CREDENTIALS,
  DEMO_SUPER_ADMIN_USER,
  DEMO_COMPANY_ADMIN_CREDENTIALS,
  DEMO_COMPANY_ADMIN_USER,
  getDemoUser,
} from '../services/demoAuth.js';

const DEMO_CREDENTIALS_BY_ROLE = {
  employee: DEMO_CREDENTIALS,
  company_admin: DEMO_COMPANY_ADMIN_CREDENTIALS,
  super_admin: DEMO_SUPER_ADMIN_CREDENTIALS,
};

export async function login(credentials) {
  const demoUser = getDemoUser(credentials);
  if (demoUser && demoUser.role !== 'super_admin') {
    setAuthToken(`demo-${demoUser.role}-token`);
    return demoUser;
  }

  const result = authLoginResponseSchema.parse(await loginRequest(credentials));
  if (result.access_token) {
    setAuthToken(result.access_token);
  }
  return result.user;
}

export async function demoLogin(role) {
  try {
    const result = authLoginResponseSchema.parse(await demoLoginRequest(role));
    if (result.access_token) {
      setAuthToken(result.access_token);
    }
    return result.user;
  } catch (error) {
    const fallbackCredentials = DEMO_CREDENTIALS_BY_ROLE[role];
    if (fallbackCredentials && (error?.status === 404 || error?.status === 405)) {
      return login(fallbackCredentials);
    }
    throw error;
  }
}

export async function getCurrentUser() {
  const payload = await currentUserRequest();
  return authUserSchema.parse(payload?.user || payload);
}

export const logout = async (user) => {
  try {
    if (![DEMO_USER.id, DEMO_SUPER_ADMIN_USER.id, DEMO_COMPANY_ADMIN_USER.id].includes(user?.id)) {
      await logoutRequest();
    }
  } finally {
    clearAuthToken();
  }
};

export async function acceptInvite(payload) {
  const result = acceptInviteResponseSchema.parse(await acceptInviteRequest(payload));
  if (result.access_token) {
    setAuthToken(result.access_token);
  }
  return result.user;
}

export async function forgotPassword(payload) {
  return authMessageResponseSchema.parse(await forgotPasswordRequest(payload));
}

export async function resetPassword(payload) {
  return authMessageResponseSchema.parse(await resetPasswordRequest(payload));
}

export async function verifyEmail(payload) {
  return authMessageResponseSchema.parse(await verifyEmailRequest(payload));
}

export async function resendVerification(payload) {
  return authMessageResponseSchema.parse(await resendVerificationRequest(payload));
}
