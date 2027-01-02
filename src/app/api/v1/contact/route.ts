import { contactSchema } from "@/lib/contact";
import { json, route } from "@/server/api/handler";
import { saveContactMessage } from "@/server/contact";

/** POST /api/v1/contact: a message from the Contact page. Public, rate limited. */
export const POST = route(
  { body: contactSchema, rateLimit: [{ name: "contact-ip", limit: 5, windowSec: 3600 }] },
  async ({ body }) => {
    // Honeypot: bots get a normal answer and nothing is saved.
    if (!body.website) await saveContactMessage(body);
    return json({ ok: true }, 201);
  },
);
