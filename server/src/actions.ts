import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(160);

export const Actions = {
  subscribeNewsletter: defineAction({
    description: "Subscribes an email address to the WARDI newsletter and launch list.",
    request: z.object({ email }),
    response: z.object({ ok: z.boolean(), already: z.boolean(), message: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.newsletterSignups).where(eq(schema.newsletterSignups.email, args.email)).limit(1);
      if (existing.length) return { ok: true, already: true, message: "You're already in the formation." };
      await db.insert(schema.newsletterSignups).values({ email: args.email });
      ctx.invalidateQueries();
      return { ok: true, already: false, message: "You're in. First word on releases comes to this inbox." };
    },
  }),

  submitCheckoutInterest: defineAction({
    description: "Records a customer's delivery details and bag contents as launch checkout interest; no payment is taken until Razorpay is configured.",
    request: z.object({
      name: z.string().trim().min(2, "Enter your full name.").max(100),
      email,
      phone: z.string().trim().max(10).regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number."),
      address: z.string().trim().min(8, "Enter your full address.").max(300),
      city: z.string().trim().min(2, "Enter your city.").max(80),
      state: z.string().trim().min(2, "Enter your state.").max(80),
      pinCode: z.string().trim().max(6).regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code."),
      items: z.string().trim().min(1).max(2000),
    }),
    response: z.object({ ok: z.boolean(), reference: z.string(), message: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.checkoutInterest).values(args).returning();
      if (!row) throw new Error("Could not save your details. Try again.");
      ctx.invalidateQueries();
      return {
        ok: true,
        reference: `WARDI-${String(row.id).padStart(4, "0")}`,
        message: "Details saved. No payment has been taken — checkout opens once pricing and Razorpay are live, and you'll be first to know.",
      };
    },
  }),

} satisfies ActionsModule;
