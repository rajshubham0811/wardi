import { createHash, randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { emailOk, json } from "./_forward.js";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

// Launch-registration submissions are stored as private JSON blobs in the
// connected Vercel Blob store ("wardi-signups"), under checkout-interest/.
// Success (with a real reference) is only returned after the write is
// confirmed. This is registration of interest only: no payment is taken,
// no order is created, and pricing is announced at launch.
export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return json(res, 405, { ok: false, message: "Method not allowed." });
  const b = req.body ?? {};
  const phone = str(b.phone).replace(/[\s-]/g, "").replace(/^\+91/, "").replace(/^91(?=[6-9]\d{9}$)/, "");
  const data = {
    name: str(b.name), email: str(b.email).toLowerCase(), phone,
    address: str(b.address), city: str(b.city), state: str(b.state),
    pinCode: str(b.pinCode), items: str(b.items),
  };
  const bad =
    data.name.length < 2 || data.name.length > 100 || !emailOk(data.email) ||
    !/^[6-9]\d{9}$/.test(data.phone) || data.address.length < 8 || data.address.length > 300 ||
    data.city.length < 2 || data.city.length > 80 || data.state.length < 2 || data.state.length > 80 ||
    !/^[1-9]\d{5}$/.test(data.pinCode) || !data.items || data.items.length > 2000;
  if (bad) return json(res, 400, { ok: false, message: "Check your details and try again." });
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return json(res, 503, { ok: false, message: "Registration is not open yet — nothing was saved. Check back at launch." });
  }
  const submittedAt = new Date().toISOString();
  const reference = `WARDI-${createHash("sha256").update(`${data.email}|${submittedAt}|${randomUUID()}`).digest("hex").slice(0, 8).toUpperCase()}`;
  const pathname = `checkout-interest/${submittedAt.replace(/[:.]/g, "-")}-${reference}.json`;
  try {
    await put(
      pathname,
      JSON.stringify({ ...data, reference, source: "wardi-beige.vercel.app/checkout", submittedAt }),
      { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: false },
    );
  } catch {
    return json(res, 502, { ok: false, message: "Could not save your details. Try again." });
  }
  return json(res, 200, {
    ok: true,
    reference,
    message: "Details saved. No payment has been taken — checkout opens once pricing and Razorpay are live, and you'll be first to know.",
  });
}
