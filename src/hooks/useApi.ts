import { useState, useEffect } from 'react';
import { authService } from '../services/strapiAuth';

interface UseApiOptions {
  immediate?: boolean;
}

export const useApi = <T>(
  apiCall: () => Promise<T>,
  options: UseApiOptions = { immediate: true }
) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await apiCall();
      setData(result);
      return result;
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (options.immediate) {
      execute();
    }
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    setData,
    reload: execute
  };
};

export const usePaginatedApi = <T>(
  apiCall: (page: number, pageSize: number) => Promise<any>,
  initialPage = 1,
  initialPageSize = 20
) => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [total, setTotal] = useState(0);

  const loadData = async (newPage?: number, newPageSize?: number) => {
    const currentPage = newPage ?? page;
    const currentPageSize = newPageSize ?? pageSize;

    setLoading(true);
    setError(null);

    try {
      const response = await apiCall(currentPage, currentPageSize);
      setData(response.data || []);
      setTotal(response.meta?.pagination?.total || 0);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, pageSize]);

  return {
    data,
    loading,
    error,
    page,
    setPage,
    pageSize,
    setPageSize,
    total,
    reload: () => loadData(),
    loadPage: (newPage: number) => setPage(newPage)
  };
};