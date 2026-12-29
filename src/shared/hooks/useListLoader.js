import { useEffect } from 'react';

/**
 * Loads a list when `deps` change. `delay` waits for typing to stop.
 * `load` receives isCurrent(): false means a newer request replaced this one,
 * so its (late) answer must be ignored.
 */
export const useListLoader = (load, deps, delay = 0) => {
  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => load(() => current), delay);
    return () => {
      current = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};

/** Goes back to the last page when the current one no longer exists (after a delete) */
export const safePagination = (pagination) => ({
  ...pagination,
  page: Math.min(pagination.page, Math.max(pagination.pages, 1)),
});
