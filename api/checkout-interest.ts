import { emailOk, forward, json } from "./_forward.js";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return json(res, 405, { ok: false, message: "Method not allowed." });
  const b = req.body ?? {};
  const data = {
    name: str(b.name), email: str(b.email).toLowerCase(), phone: str(b.phone),
    address: str(b.address), city: str(b.city), state: str(b.state),
    pinCode: str(b.pinCode), items: str(b.items),
  };
  const bad =
    data.name.length < 2 || data.name.length > 100 || !emailOk(data.email) ||
    !/^[6-9]\d{9}$/.test(data.phone) || data.address.length < 8 || data.address.length > 300 ||
    data.city.length < 2 || data.state.length < 2 || !/^[1-9]\d{5}$/.test(data.pinCode) ||
    !data.items || data.items.length > 2000;
  if (bad) return json(res, 400, { ok: false, message: "Check your details and try again." });
  const failed = await forward("checkout-interest", data);
  if (failed) return json(res, failed.status, failed.body);
  return json(res, 200, {
    ok: true,
    reference: "WARDI-REGISTERED",
    message: "Details saved. No payment has been taken — checkout opens once pricing and Razorpay are live, and you'll be first to know.",
  });
}
