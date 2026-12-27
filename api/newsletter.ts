import { createHash } from "node:crypto";
import { list, put } from "@vercel/blob";
import { emailOk, json } from "./_forward.js";

// Newsletter signups are stored as one private JSON blob per email in the
// connected Vercel Blob store ("wardi-signups"). The pathname is a SHA-256
// hash of the normalised email, which gives dedupe without exposing the
// address in the pathname. Success is only returned after the blob write
// (or an existing record) is confirmed.
export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return json(res, 405, { ok: false, message: "Method not allowed." });
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!emailOk(email)) return json(res, 400, { ok: false, message: "Enter a valid email address." });
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return json(res, 503, { ok: false, message: "Signups are not open yet — nothing was saved. Check back at launch." });
  }
  const key = createHash("sha256").update(email).digest("hex");
  const pathname = `newsletter/${key}.json`;
  try {
    const existing = await list({ prefix: pathname, limit: 1 });
    if (existing.blobs.some((b) => b.pathname === pathname)) {
      return json(res, 200, { ok: true, already: true, message: "You're already in the formation." });
    }
    await put(
      pathname,
      JSON.stringify({ email, source: "wardi-beige.vercel.app/newsletter", submittedAt: new Date().toISOString() }),
      { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: false },
    );
  } catch {
    return json(res, 502, { ok: false, message: "Could not save your details. Try again." });
  }
  return json(res, 200, { ok: true, already: false, message: "You're in. First word on releases comes to this inbox." });
}
