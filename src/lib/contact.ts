import { z } from "zod";

export const CONTACT_TOPICS = [
  { id: "order", label: "About an order" },
  { id: "collab", label: "Want to collab" },
  { id: "wholesale", label: "Wholesale or bulk" },
  { id: "feedback", label: "Feedback" },
  { id: "other", label: "Something else" },
] as const;

export type ContactTopicId = (typeof CONTACT_TOPICS)[number]["id"];
export const topicLabel = (id: string) => CONTACT_TOPICS.find((t) => t.id === id)?.label ?? id;

/** Contact form. A phone number or an email is needed so we can reply. */
export const contactSchema = z
  .strictObject({
    name: z.string().trim().min(2, "Enter your name").max(80),
    phone: z
      .string()
      .transform((v) => v.replace(/[\s-]/g, ""))
      .pipe(z.union([z.literal(""), z.string().regex(/^(?:\+92|92|0)3\d{9}$/, "Enter a valid mobile number, e.g. 03XX XXXXXXX")]))
      .optional(),
    email: z.union([z.literal(""), z.string().trim().toLowerCase().pipe(z.email("Enter a valid email").max(254))]).optional(),
    topic: z.enum(CONTACT_TOPICS.map((t) => t.id) as [ContactTopicId, ...ContactTopicId[]], { message: "Choose a topic" }),
    message: z.string().trim().min(10, "Tell us a little more (at least 10 letters)").max(1500),
    /** Honeypot: people leave it empty. */
    website: z.string().max(200).optional(),
  })
  .refine((v) => Boolean(v.phone) || Boolean(v.email), { message: "Add a phone number or an email so we can reply", path: ["phone"] });

export type ContactInput = z.infer<typeof contactSchema>;
