// Vercel API client. The serverless functions in /api validate input and
// forward it to WARDI_SIGNUP_WEBHOOK_URL when configured; until then they
// return an honest error instead of pretending a signup was saved.
async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { message?: string };
  if (!res.ok) throw new Error(data.message ?? "Something went wrong. Try again.");
  return data as T;
}

export const api = {
  subscribeNewsletter: (args: { email: string }) =>
    post<{ ok: boolean; already: boolean; message: string }>("/api/newsletter", args),
  submitCheckoutInterest: (args: {
    name: string; email: string; phone: string; address: string;
    city: string; state: string; pinCode: string; items: string;
  }) => post<{ ok: boolean; reference: string; message: string }>("/api/checkout-interest", args),
};
