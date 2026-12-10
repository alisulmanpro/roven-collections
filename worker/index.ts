/**
 * Tiny API. Only /api/* requests reach this Worker; every page is served
 * straight from static assets (see wrangler.jsonc "run_worker_first").
 *
 * TODO (next backend step): save orders in Cloudflare D1 and notify the shop.
 * For now a valid order is only logged (visible in the Worker's Logs).
 */
import { orderSchema } from "../src/lib/schemas";
import { allProductIds } from "../src/lib/products";

type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/order") {
      if (request.method !== "POST") return json({ ok: false, message: "Method not allowed" }, 405);

      let data: unknown;
      try {
        data = await request.json();
      } catch {
        return json({ ok: false, message: "Invalid request" }, 400);
      }

      const parsed = orderSchema.safeParse(data);
      if (!parsed.success) {
        const errors: Record<string, string> = {};
        for (const issue of parsed.error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
        return json({ ok: false, message: "Please check the highlighted fields.", errors }, 400);
      }

      const order = parsed.data;
      if (order.website) return json({ ok: true }); // honeypot: pretend success
      if (!allProductIds().includes(order.productId)) return json({ ok: false, message: "This product is no longer available." }, 400);

      console.log("[order]", JSON.stringify({ at: new Date().toISOString(), ...order, website: undefined }));
      return json({ ok: true });
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
