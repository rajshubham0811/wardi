# WARDI®

**EARNED, NOT GIVEN.**

WARDI is an early-stage Indian premium performance-lifestyle brand — athletic functionality, tactical design language and contemporary streetwear. This repository holds the website code: an all-black, tonal, spec-sheet editorial storefront for Prototype 01 (Compression T-Shirt, Baggy Jogger, WARDI Cap), currently pre-launch with launch-registration checkout.

> Note: product and logo image assets are not included in this initial code push and need to be added under `client/src/assets/` for the site to render imagery.

Discipline. Dominance. Purpose.

## Vercel (git-connected build)

This tree builds standalone on Vercel: `npm run build` (Vite) outputs `dist/`,
configured in `vercel.json`. It has no dependency on the Muse space runtime.

Newsletter and checkout-interest forms POST to `/api/newsletter` and
`/api/checkout-interest`. Those functions validate input and forward it to
`WARDI_SIGNUP_WEBHOOK_URL` (see `.env.example`). Until that env var is set in
Vercel, they return 503 and the site says signups are not open yet — no
submission is reported as saved unless the webhook accepts it. No payment is
taken; Razorpay/GST/shipping still need real credentials before checkout opens.
