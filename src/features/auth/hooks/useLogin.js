import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../app/routes.constants.js';
import { useAuth } from './useAuth.js';

const ROLE_DESTINATIONS = {
  employee: ROUTES.CHAT,
  company_admin: ROUTES.ADMIN_USERS,
  super_admin: ROUTES.PLATFORM_TENANTS,
};

export function useLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      navigate(ROLE_DESTINATIONS[user.role] || ROUTES.CHAT, { replace: true });
    },
  });
}

export function useDemoLogin() {
  const { demoLogin } = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: demoLogin,
    onSuccess: (user) => {
      navigate(ROLE_DESTINATIONS[user.role] || ROUTES.CHAT, { replace: true });
    },
  });
}
