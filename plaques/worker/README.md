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
## Size-aware upgrade

The existing /order endpoint remains available for legacy clients, with their original 198-plate standard pricing. The size-aware /order-v2 endpoint requires a size on every order line and applies the minimum separately to each size/finish combination. The staged frontend is not activated until /health returns ready=true and orderVersion=2 after deploy. All displayed prices remain estimates subject to final confirmation. There is no need to expose the Resend key or create a new Worker.

From your existing Windows checkout, run git pull --ff-only, node test.mjs, node test-frontend.mjs, and npx.cmd --yes wrangler@latest deploy --config wrangler.jsonc. Verify /health then activate the staged frontend. The configured Resend secret is required for deployment.


## January 2027 material pricing update

Order API v3 adds a priced Baltic birch finish, while v1 and v2 preserve the
pricing behavior seen by older clients. Deploy the Worker, confirm that
/health reports ready: true and orderVersion: 3, then activate the staged
frontend files. All prices remain subject to artwork/proof and final review.
