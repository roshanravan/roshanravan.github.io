# Rayan Gems plaque order email Worker

Dedicated Cloudflare Worker. The public GitHub Pages site must never contain a Resend API key. The sender is orders@roshanravan.omg.lol; the fixed recipient is rayan.gems.inc@gmail.com. No customer email is sent automatically. Resend receives the order contact information, quantities and a CSV attachment to deliver the order to Rayan Gems. No spreadsheet is created.

## Deploy from the repository

Use a supported Node.js LTS version and the Cloudflare account that owns roshanravan.workers.dev.

```powershell
cd plaques/worker
node test.mjs
npx --yes wrangler@latest login
npx --yes wrangler@latest deploy
npx --yes wrangler@latest secret put RESEND_API_KEY
```

Create a new sending-only Resend key for the verified roshanravan.omg.lol domain and enter it at the Wrangler secret prompt. Do not paste it into source, configuration, scripts or command arguments. In Resend, revoke the previously exposed key after migrating anything that uses it.

Take the worker URL printed by Wrangler and check its /health endpoint. It should return {"ready":true}. Then send a clearly marked test order using a POST to /order with Origin: https://roshanravan.omg.lol and confirm receipt of the email and CSV in Rayan Gems' mailbox. Only after that test succeeds, set window.RAYAN_RESEND_ENDPOINT in plaques/config.js to the deployed worker URL plus /order and bump the config.js cache version in index.html.

Validation checks the per-finish minimum, prices, quantities and catalog names; unknown engravings require a quote. Limits are per Cloudflare location, not global account-wide guarantees. Honeypot, rate limits and Resend idempotency reduce spam and duplicate submissions; consider Cloudflare Turnstile if the public endpoint attracts abuse. Never log order data or credentials.
