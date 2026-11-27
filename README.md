# Prism CRM — Glassmorphism CRM Dashboard

An original glassmorphism CRM dashboard headlined by **+$17,250 pipeline
value this month**, written from scratch in React 19 + TypeScript + Vite +
Tailwind CSS v4. All code, copy, and demo content in this project is original.

## Honest note on the source

This project was inspired by a Code & Chill Facebook reel titled
"CRM Dashboard Glassmorphism +$17,250" (96k views). Only the reel's title was
visible — Facebook's login wall blocked watching the video itself — so this is
**not a frame-by-frame copy**. It is a faithful interpretation of that kind of
dashboard (a dark glassmorphism CRM headlined by +$17,250) rebuilt in a clean
modern house style, with the headline figure reproduced exactly as the title
stated. It is distinct from the earlier `sylva-crm-sales` copy: different
brand (Prism CRM), a dark glassmorphism look, USD currency, and a different
layout and dataset.

## What it does

- **Pipeline value $17,250** — live-computed from the 10 demo deals in
  `src/data/crm.ts`. "Pipeline value this month" means the sum of ALL deal
  values created this month (won + open): 1,200 + 850 + 2,400 + 1,500 +
  3,800 + 2,900 + 2,100 + 1,400 + 700 + 400 = **17,250** (verified by
  script). Nothing headline is hard-coded.
- **Win rate** — computed live from the deals (won / total): 4 of 10 deals
  won at seed, so **40%**.
- **Deal pipeline** — four glass columns (New / Contacted / Negotiation /
  Won). Each deal card has working **Advance** and **Move back** buttons;
  moving a deal updates the column totals, the pipeline value and the
  win rate live.
- **Contacts** — 10 demo contacts with **live search** (filters by name,
  company or email as you type).
- **Add-contact form** — validated (name, company and a valid email
  required); new contacts appear in the list, raise the contacts count,
  and append an activity entry.
- **Add-deal form** — validated (title, company and a value over $0);
  new deals appear in the chosen pipeline column and change the pipeline
  value, win rate and open-deal count live.
- **Activity timeline** — recent calls, emails, meetings and deal events,
  newest first; adding a deal or contact appends an entry.
- **Real glassmorphism** — genuine CSS: translucent `bg-white/10` cards
  with `backdrop-blur` over a dark gradient background with blurred
  violet / cyan / fuchsia glow blobs. Not flat solid cards.
- **Bilingual EN / عربي** — full language toggle (saved in `localStorage`
  under `crm-glass-lang`); switches the whole UI to Arabic with RTL layout.
  Currency is $ throughout, in both languages.
- State (deals, contacts, activities) persists in `localStorage`
  (`crm-glass-state`); a "Reset demo data" button restores the seed data.

## Demo data

All deals, contacts and figures are **fictional sample data** for a made-up
company ("Prism CRM"), covering November 2026. The footer labels the page
as demo data, and changes are stored only in the visitor's own browser —
nothing is sent anywhere.

## Run it

```bash
npm run build   # tsc + vite build -> dist/
npm run dev     # local dev server
npm run preview # serve the production build
```

## Tech

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Phosphor icons (`@phosphor-icons/react`)
- Hand-rolled JSON i18n (`src/i18n.ts`, `locales/en/common.json`,
  `locales/ar/common.json`) — no i18n library
