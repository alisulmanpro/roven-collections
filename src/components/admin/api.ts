/** Calls an admin API from the browser. Never throws: you get `ok` and a message you can show. */
export async function adminFetch<T = unknown>(url: string, init?: { method?: string; body?: unknown }): Promise<{ ok: true; data: T } | { ok: false; message: string }> {
  try {
    const res = await fetch(url, {
      method: init?.method ?? "GET",
      headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
    const data = await res.json().catch(() => null);
    if (res.ok) return { ok: true, data: data as T };
    const e = (data as { error?: { message?: string } } | null)?.error;
    return { ok: false, message: res.status === 401 ? "Please log in again." : (e?.message ?? "Something went wrong. Try again.") };
  } catch {
    return { ok: false, message: "No connection. Check your internet and try again." };
  }
}
