"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { adminFetch } from "./api";

type Init = { method?: string; body?: unknown };
type Result<T> = Awaited<ReturnType<typeof adminFetch<T>>>;

/**
 * Talks to the admin API through TanStack Query: reads go through `fetchQuery`, writes through `useMutation`.
 * Every successful write marks the cached admin reads as old. It gives back the same `{ ok, data | message }` as `adminFetch`, so it never throws.
 */
export function useAdminRequest() {
  const qc = useQueryClient();
  const write = useMutation({
    mutationFn: ({ url, init }: { url: string; init: Init }) => adminFetch(url, init),
    onSuccess: (res) => { if (res.ok) void qc.invalidateQueries({ queryKey: ["admin"] }); },
  });
  const { mutateAsync } = write;
  const run = useCallback(
    <T = unknown>(url: string, init?: Init): Promise<Result<T>> =>
      !init?.method || init.method === "GET"
        ? qc.fetchQuery({ queryKey: ["admin", url], queryFn: () => adminFetch<T>(url), staleTime: 0 })
        : (mutateAsync({ url, init }) as Promise<Result<T>>),
    [qc, mutateAsync],
  );
  return { run, pending: write.isPending };
}
