import { emailOk, forward, json } from "./_forward";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return json(res, 405, { ok: false, message: "Method not allowed." });
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!emailOk(email)) return json(res, 400, { ok: false, message: "Enter a valid email address." });
  const failed = await forward("newsletter", { email });
  if (failed) return json(res, failed.status, failed.body);
  return json(res, 200, { ok: true, already: false, message: "You're in. First word on releases comes to this inbox." });
}
