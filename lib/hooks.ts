"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { QueryKey } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "./api";
import type { ListQuery, Paginated } from "./types";

export function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export function usePagedSearch() {
  const [page, setPage] = useState(1);
  const [search, setSearchState] = useState("");
  const debouncedSearch = useDebouncedValue(search);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPage(1);
  }, []);

  return {
    page,
    setPage,
    search,
    setSearch,
    debouncedSearch,
  };
}

export function usePagedQuery<T, Q extends ListQuery>(
  queryKey: (query: Q) => QueryKey,
  loader: (query: Q) => Promise<Paginated<T>>,
  extraQuery?: Omit<Q, keyof ListQuery>,
) {
  const paging = usePagedSearch();
  const query = {
    page: paging.page,
    limit: 10,
    search: paging.debouncedSearch || undefined,
    ...(extraQuery ?? {}),
  } as Q;

  const result = useQuery({
    queryKey: queryKey(query),
    queryFn: () => loader(query),
    placeholderData: keepPreviousData,
  });

  return {
    page: paging.page,
    setPage: paging.setPage,
    search: paging.search,
    setSearch: paging.setSearch,
    data: result.data?.items ?? [],
    total: result.data?.meta.total ?? 0,
    totalPages: result.data?.meta.totalPages ?? 0,
    loading: result.isPending,
    fetching: result.isFetching,
    error: result.error ? errorMessage(result.error) : null,
  };
}

export function useLookupQuery<T>(
  queryKey: QueryKey,
  loader: (query: ListQuery) => Promise<Paginated<T>>,
) {
  return useQuery({
    queryKey,
    queryFn: async () => {
      const result = await loader({ page: 1, limit: 100 });
      return result.items;
    },
  });
}
