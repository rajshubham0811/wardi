# WARDI®

**EARNED, NOT GIVEN.**

WARDI is an early-stage Indian premium performance-lifestyle brand — athletic functionality, tactical design language and contemporary streetwear. This repository holds the website code: an all-black, tonal, spec-sheet editorial storefront for Prototype 01 (Compression T-Shirt, Baggy Jogger, WARDI Cap), currently pre-launch with launch-registration checkout.

> Note: product and logo image assets are not included in this initial code push and need to be added under `client/src/assets/` for the site to render imagery.

Discipline. Dominance. Purpose.

## Vercel (git-connected build)

This tree builds standalone on Vercel: `npm run build` (Vite) outputs `dist/`,
configured in `vercel.json`. It has no dependency on the Muse space runtime.

Newsletter signups POST to `/api/newsletter`, which validates the email and
stores one private JSON record per address in the connected Vercel Blob store
`wardi-signups` (pathname `newsletter/<sha256-of-email>.json`, deduped);
success is only reported after the write is confirmed. Retrieve signups in
the Vercel dashboard under Storage → wardi-signups, or via the Blob API with
the project's `BLOB_READ_WRITE_TOKEN`. Checkout-interest (launch registration) POSTs to `/api/checkout-interest`,
which validates Indian address/PIN/mobile details and stores one private JSON
record per registration in the same Blob store under `checkout-interest/`,
returning a real `WARDI-XXXXXXXX` reference only after the write is confirmed.
No payment is taken and no order is created; Razorpay/GST/shipping still need
real credentials before checkout opens.
