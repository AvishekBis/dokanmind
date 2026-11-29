# DokanMind

**পাড়ার মুদি দোকানের জন্য AI ম্যানেজার: an AI manager for neighbourhood grocery shops in Bangladesh.**

Team **Winterfell_AB** · AetherMind 2026 (BRAC University Computer Club) · Track 2.3: Daily Goods (FMCG) & Retail

> ডিজিটাল খাতা না, ডিজিটাল ম্যানেজার। Not a digital ledger, a digital manager.

**Prototype:** https://dokanmind.vercel.app · **Pitch video:** https://youtu.be/Kn5ZK5zXmGw · **Code:** https://github.com/AvishekBis/dokanmind

---

## Round 1 status: static frontend prototype only

Per the AetherMind 2026 rulebook (sections 3.2 and 5.3), until **11 December 2026, 12:00 PM** this repository contains **only the static frontend mockup and documentation**. There is **no backend, database, API integration or AI/ML code** here. Every screen runs in the browser on **sample data** (`apps/web/src/lib/mock.ts`) saved in `localStorage`; "AI" results in the mockup (forecast, memo reading, voice understanding, chat answers) are scripted samples that show the intended user flow.

The backend, database and AI will be written during the build phase (11–20 December 2026), with daily commits from each team member.

## The problem

Bangladesh's daily goods market runs on neighbourhood grocery shops (*mudi dokan*). The shopkeeper keeps credit (*baki*) in a paper khata, buys stock by guesswork (running out before Eid, throwing away expired goods), cannot compare distributors' prices, and has no records a lender will accept. FMCG companies, in turn, know what they sell to distributors but not what actually sells in the shops.

## The solution (shown in the prototype)

| Screen | What the shopkeeper does |
|---|---|
| Home | Morning forecast card ("Eid is coming, order 30 packets of semai?"), today's numbers, alerts |
| Voice entry | Says "করিম ভাই ৩৫০ টাকার বাকি নিল" and confirms; the entry goes into the khata (browser speech recognition + simple Bangla rules in the mockup) |
| Credit khata | Add customers, see each customer's ledger with running balance and purchase history, credit limit with reasons, polite reminders via WhatsApp / SMS |
| Cash memo | Builds a numbered memo for a customer; print / PDF or share on WhatsApp; stock and khata update |
| Memo scan | Photo of a distributor's memo → items to check → added to stock (sample result in the mockup) |
| Forecast | Next 14 days of demand with a range and the reasons ("ঈদ সামনে") |
| Auto-order | Compares three distributors, drafts the order, sent only after the shopkeeper approves |
| Distributor portal | Approved orders, area demand, delivery list |
| FMCG dashboard | Anonymous area × product heatmap, stock-out alerts, offer impact |

Works on phone and laptop (responsive), light purple design, installable as a PWA.

## Planned architecture (to be built 11–20 December)

- **Web:** this Next.js app, switched from sample data to the API.
- **API:** Node.js + Express, JWT login with three roles (shopkeeper, distributor, FMCG company).
- **Database:** PostgreSQL.
- **AI service (Python):** demand forecasting model with explanations; Bangla speech-to-text and intent extraction; memo OCR (Bangla + English); agents that draft orders and reminders (human approval required); a Bangla assistant answering from the shop's own data.
- **Privacy:** FMCG companies see only aggregated, anonymous data; lenders see a shop's records only with the shopkeeper's consent.

## UN SDG targets

- **8.3**: growth of micro and small enterprises and their access to financial services
- **9.3**: small enterprises' access to affordable credit and integration into value chains
- **12.3**: halve food waste at the retail level (forecasting and expiry alerts)
- **1.4**: equal access to financial services (transaction records as credit history)

## Run the prototype

```bash
cd apps/web
npm install
npm run dev        # http://localhost:3000
```

## AI tools and APIs used (disclosure)

- **Claude (Anthropic), via Claude Code:** used by the team as a coding assistant for this frontend mockup, its sample data, the documentation and the pitch deck. The team chose the product and design and reviewed everything.
- **Browser Web Speech API (`bn-BD`)** in Chrome / Edge: used by the voice screen; the browser vendor's speech service processes the audio.
- **Open-source libraries:** Next.js, React, Tailwind CSS (see `apps/web/package.json`). Fonts: Hind Siliguri and Inter (Google Fonts).
- Market figures in the pitch deck are estimates from public sources (The Business Standard, UNCDF, Future Startup), not our own field research.

## License

MIT
