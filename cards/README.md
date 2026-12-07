# متجر الكروت — Card store (separate app inside the Dawati repo)

This folder is a **completely separate website** from Dawati. It has its own packages, its own
database and its own Vercel project. Nothing in Dawati was changed, and nothing here touches Dawati.
Its database tables all start with `cs_`, so they can never clash with Dawati's.

## What it does

| Who | Where | What |
|---|---|---|
| **Owner (you)** | `/owner` | Log in with your **real email + password**, log out. See new orders (the page refreshes itself, with a red counter). Give the card code(s) to the agent, or cancel an order (the money goes back to the agent's wallet automatically). |
| | `/owner/agents` | Add agents (name + code). **Send balance to an agent's wallet** (e.g. the agent pays you 300 $ cash → you send 300). Deduct by mistake-correction. **Change an agent's code if they lose it** (they are logged out everywhere). Stop / re-enable an agent. Wallet and order history per agent. |
| | `/owner/cards` | **94 ready-made Libya cards** come pre-loaded (Libyana, Almadar, LTT, beIN SPORTS, TOD, PUBG, Free Fire, Jawaker, eFootball, PlayStation, Xbox, Steam, Google Play, iTunes, SHEIN, Shahid, Netflix, Telegram…). Tick ☑ the ones you don't want → «حذف المحدد», or delete a whole section. «إضافة الكروت الجاهزة» brings deleted ones back. **Add your own cards** (name, section, price, picture), edit prices, hide. |
| | `/owner/account` | Change your email or password. |
| **Agent** | `/agent/login` | Log in with **name + code** (no email). Log out. |
| | `/agent` | See all cards with prices and sections. Tap a card → choose quantity → **«تأكيد الشراء»**: the price is **taken from the wallet automatically** and the order reaches you. |
| | `/agent/orders` | Their orders; the code appears here when you deliver it (with a copy button). |
| | `/agent/wallet` | Balance and every movement (top-ups, purchases, refunds). |

Money safety: a purchase and the wallet charge happen in **one database transaction**; the wallet can
never go below zero (checked in SQL and by a database rule); a double tap on «تأكيد الشراء» buys only
once; cancelling refunds exactly once.

## Run it on your computer

```bash
cd cards
npm install
OWNER_SETUP_TOKEN=any-local-secret-123456 npm run dev
```

Open http://localhost:3100/owner/setup, create your owner account, then http://localhost:3100/owner.
(Dawati uses port 3000; this app uses 3100, so both can run together.)

`npm test` runs the money / wallet tests.

## Put it online (Vercel) — a second project, Dawati stays as it is

1. Vercel → **Add New… → Project** → import the **same** `dawati` repository again.
2. **Root Directory → `cards`** (important: this is what makes it a separate site). Framework: Next.js.
3. **Environment Variables**: `OWNER_SETUP_TOKEN` (a long secret, at least 16 characters),
   and optionally `NEXT_PUBLIC_STORE_NAME`, `NEXT_PUBLIC_CURRENCY`.
4. **Deploy**, then **Storage → Create Database → Neon (Postgres)**, region Frankfurt, connect it
   to this project, and **Redeploy**. Use a **new** database for this project, not Dawati's.
   Tables are created automatically on the first visit.
5. Open `https://<this-project>.vercel.app/owner/setup` → enter `OWNER_SETUP_TOKEN`, your email and a
   password → log in at `/owner`.
6. Optional: your own domain in **Settings → Domains** (e.g. `cards.yourdomain.ly`).

Tip: so that Dawati is not rebuilt when only `cards/` changes, in the **Dawati** Vercel project set
*Settings → Git → Ignored Build Step* to `git diff --quiet HEAD^ HEAD -- . ':!cards'`. In the cards
project you can use `git diff --quiet HEAD^ HEAD -- .` so it only rebuilds when `cards/` changes.

## Forgot the owner password?

Open `/owner/setup` again, enter `OWNER_SETUP_TOKEN` (keep it in Vercel), your email and a new
password. If you deleted the token from Vercel, add it again and redeploy first.

## Ready-made cards and prices

The list is in `lib/catalog.js`; the card pictures are drawn by `lib/cardArt.js` in each brand's
colours (our own drawings, not the official logos; upload an official photo with «تعديل» if you
want). **Prices are starting estimates** (Libyan dinar cards converted at about 7 LYD = 1 $): set your
real prices with «تعديل».

## Telegram notification for each new order (optional)

1. In Telegram, talk to **@BotFather** → `/newbot` → copy the token.
2. Send any message to your new bot, then open
   `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `chat.id`.
3. Add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in Vercel and redeploy.

## Files

```
cards/
  app/owner/…        owner dashboard (orders, agents, cards, account, login, setup)
  app/agent/…        agent dashboard (cards, buy, orders, wallet, login)
  app/img/[id]       card pictures (stored in the database)
  lib/store.js       all business rules (wallet, orders, cards, agents)
  lib/migrations.js  database tables (all named cs_…)
  lib/db.js          Postgres (Neon) in production, embedded database locally
  lib/auth.js        login sessions (secure cookies)
  tests/             wallet / order tests
```
