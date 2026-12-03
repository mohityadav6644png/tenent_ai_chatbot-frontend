import { useQuery } from '@tanstack/react-query';
import { listCompanyFiles } from '../../../api/v1/companyFiles.api.js';

export const COMPANY_FILES_QUERY_KEY = ['company-files'];

export function useCompanyFiles(options = {}) {
  return useQuery({
    queryKey: COMPANY_FILES_QUERY_KEY,
    queryFn: ({ signal }) => listCompanyFiles({ signal }),
    retry: false,
    refetchInterval: (query) => {
      const files = query?.state?.data?.files;
      if (Array.isArray(files) && files.some((f) => f.status === 'processing')) {
        return 3000;
      }
      return false;
    },
    ...options,
  });
}
