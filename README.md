# Hartman Estates (Demo)

A fully functional demo real estate website: Ava Hartman, Hartman Estates | Global Luxury, Denver Metro.
All people, listings, prices, and statistics are fictional. Original branding, built to the quality bar of a luxury single-agent site.

Static site, zero build step. Hash routing, localStorage persistence, no backend.

## Files
- `index.html` page shell, fixed header/nav, footer, newsletter form
- `styles.css` design system (near-black #0B0B0B, off-white #F7F4EF, gold #B49A6A, Playfair Display + Inter)
- `data.js` demo data: 36 listings, 8 neighborhoods, 12 articles, testimonials, sold results, market stats
- `app.js` router and all views/functionality
- `vercel.json` clean URLs and security/cache headers

## Features
Home with hero search/estimate tabs, Buy, Sell, Relocation, Neighborhoods + 8 details, Market Stats with charts,
Search (grouped autocomplete, free-text place resolution, filters, sort, custom map with price pins and hover sync,
save search), Property Detail (gallery lightbox, mortgage calculator prefilled with tax/HOA, tour booking, compare,
flyer download, commute estimator), multi-step Home Value estimate with comparable sales, Journal + articles with
pausable marquee, About, Contact, Saved (favorites, saved searches, compare, recently viewed, demo leads), Privacy, 404.
Every form validates and stores demo leads in localStorage. Nothing is emailed.

Nav fix: the header is transparent only at the top of the home hero; it is solid black on scroll and on every
inner view, with content padding so nothing slides underneath. Full-screen mobile menu.

## Run locally
```bash
cd hartman-estates
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to Vercel
Option 1, Vercel CLI:
```bash
npm i -g vercel
cd hartman-estates
vercel --prod
```
No build command, no output directory setting needed. Framework preset: Other.

Option 2, Vercel dashboard:
1. Push this folder to a GitHub repo.
2. Vercel dashboard, Add New Project, import the repo.
3. Framework preset: Other. Build command: empty. Output directory: `.` (root).
4. Deploy.

Option 3, Muse Vercel connector:
Use `create_deployment` with the files in this folder once team access is authorized.

## Going live for real (later)
Replace `data.js` seed data with an IDX/MLS feed, route leads to a CRM, add email alerts for saved searches,
analytics, a real map provider, and legal review of disclaimers. The UI structure already supports all of it.
