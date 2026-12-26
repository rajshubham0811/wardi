// Shared forwarding for WARDI form submissions. Submissions are only
// reported as saved when the configured webhook accepts them.
export async function forward(kind: string, payload: Record<string, unknown>) {
  const url = process.env.WARDI_SIGNUP_WEBHOOK_URL;
  if (!url) {
    return { status: 503, body: { ok: false, message: "Signups are not open yet — nothing was saved. Check back at launch." } };
  }
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind, ...payload, submittedAt: new Date().toISOString() }),
  });
  if (!res.ok) {
    return { status: 502, body: { ok: false, message: "Could not save your details. Try again." } };
  }
  return null;
}

export function json(res: any, status: number, body: unknown) {
  res.status(status).json(body);
}

export const emailOk = (e: unknown): e is string =>
  typeof e === "string" && e.trim().length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
