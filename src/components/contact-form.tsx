"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check } from "./icons";
import { CONTACT_TOPICS, contactSchema, type ContactTopicId } from "@/lib/contact";

const input = "w-full rounded-lg border border-[#d1d1d1] bg-white px-3.5 py-3 text-[15px] font-normal outline-none transition focus:border-steel focus:shadow-[0_0_0_3px_rgba(182,182,182,.25)]";

function Err({ msg }: { msg?: string }) {
  return msg ? <span role="alert" className="text-[12px] font-medium text-[#4f4f4f]">{msg}</span> : null;
}

/** Contact page form. Messages land in Admin → Messages. */
export function ContactForm() {
  const [topic, setTopic] = useState<ContactTopicId>("order");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [formError, setFormError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const raw = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = contactSchema.safeParse({ ...raw, topic });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const i of parsed.error.issues) next[String(i.path[0] ?? "form")] ??= i.message;
      setErrors(next);
      return;
    }
    setErrors({});
    setFormError("");
    setState("sending");
    try {
      const res = await fetch("/api/v1/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (res.ok) return setState("sent");
      const body = await res.json().catch(() => ({}));
      setFormError(res.status === 429 ? "Too many messages. Please try again in a while, or message us on WhatsApp." : body?.error?.message ?? "We could not send your message. Please try again.");
    } catch {
      setFormError("No connection. Please check your internet and try again.");
    }
    setState("idle");
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-2xl bg-ink p-8 text-cream">
        <div className="flex items-center gap-3 text-silver"><Check size={28} /><span className="font-serif text-3xl">Message sent</span></div>
        <p className="mt-3 text-[15px] leading-7 text-[#c4c4c4]">Thank you. We read every message and reply on the phone number or email you gave.</p>
        <button type="button" onClick={() => setState("idle")} className="mt-5 rounded-lg border border-silver px-5 py-3 text-sm font-semibold text-silver transition hover:bg-silver hover:text-ink">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-2xl bg-card p-6 sm:p-8">
      <h2 className="font-serif text-3xl sm:text-4xl">Send us a message</h2>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">What is it about?</legend>
        <div className="flex flex-wrap gap-2">
          {CONTACT_TOPICS.map((t) => (
            <button key={t.id} type="button" aria-pressed={topic === t.id} onClick={() => setTopic(t.id)} className={`cursor-pointer rounded-full border px-4 py-2 text-[13px] font-medium transition ${topic === t.id ? "border-ink bg-ink text-paper" : "border-[#d1d1d1] bg-white hover:border-ink"}`}>{t.label}</button>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">Your name
        <input name="name" autoComplete="name" maxLength={80} placeholder="Full name" className={input} />
        <Err msg={errors.name} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Phone / WhatsApp
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" className={input} />
          <Err msg={errors.phone} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Email <span className="font-normal text-mute">(optional)</span>
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" className={input} />
          <Err msg={errors.email} />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">Message
        <textarea name="message" rows={5} maxLength={1500} placeholder={topic === "collab" ? "Tell us about you: your page or channel, your audience and what you have in mind." : topic === "order" ? "Your order number (RC-…) and your question." : "How can we help?"} className={`${input} resize-y`} />
        <Err msg={errors.message} />
      </label>
      <div className="absolute -left-[9999px]" aria-hidden="true"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {formError && <p role="alert" className="text-sm font-medium text-[#4f4f4f]">{formError}</p>}
      <button type="submit" disabled={state === "sending"} className="mt-1 flex items-center justify-center gap-3 rounded-lg bg-ink px-5 py-4 text-sm font-semibold text-paper transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60">
        {state === "sending" ? "Sending..." : <>Send message <ArrowUpRight size={15} /></>}
      </button>
      <p className="text-[13px] leading-6 text-mute">Add a phone number or an email so we can reply. We never share your details.</p>
    </form>
  );
}
