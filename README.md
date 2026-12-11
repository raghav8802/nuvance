# Nuvance and Co — Website

Website for **Nuvance and Co** (Accounting • Taxation • Advisory), built with [Vite](https://vite.dev) and [Three.js](https://threejs.org), ready to deploy on **Vercel**.

## Deploy on Vercel

1. Push this repository to GitHub.
2. In Vercel, click **Add New → Project** and import the repository.
3. Vercel detects the settings from `vercel.json` (framework: Vite, build: `npm run build`, output: `dist`). Click **Deploy**.
4. Optional, to have the contact form email you directly: add these in **Project → Settings → Environment Variables**, then redeploy:

   | Variable | Required | Example |
   | --- | --- | --- |
   | `RESEND_API_KEY` | yes | API key from [resend.com](https://resend.com) (free tier available) |
   | `CONTACT_TO` | no | `team@nuvance.in` (default) |
   | `CONTACT_FROM` | no | `Nuvance Website <website@nuvance.in>` (domain must be verified in Resend) |

   Without these, the form still works: it opens the visitor's email app with the enquiry pre-filled.
5. Add your domain under **Project → Settings → Domains** (e.g. `nuvance.in`).

Or from the command line: `npm i -g vercel && vercel` (then `vercel --prod`).

## Local development

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build
```

`npm run dev` doesn't run the `/api` function, so the form falls back to email there. To test the function locally use `vercel dev` with a `.env.local` (see `.env.example`).

## Logo

The logo is vector artwork rebuilt from the brand sign (`design/nuvance-logo-photo.jpg`):
the ribbon mark plus the wordmark set in Poppins Medium.

- `public/logo.svg` – full logo for light backgrounds
- `public/logo-white.svg` – full logo for dark backgrounds
- `public/favicon.svg` – mark only (also used for the app icons)
- `js/logo-geometry.js` – mark outline used by the 3D hero
- In `index.html` the logo is one inline `<symbol id="nv-logo">`, reused in the nav and footer; colours are set per context in `css/style.css` (`.nv-logo`).

## Structure

```
index.html          Page markup, SEO and social tags
css/style.css       Styles, light/dark theme
js/app.js           Content, interactions, tax/GST calculators, compliance tracker, contact form
js/scene.js         Three.js 3D hero logo and interactive globe
js/logo-geometry.js Outline of the logo mark for the 3D hero
api/contact.js      Vercel serverless function that emails enquiries via Resend
public/             Favicon, app icons, social share image, robots.txt, 404 page
vercel.json         Vercel build settings, security and caching headers
design/             Original flyer and logo photo (not deployed)
```

## Content to review

- Tax calculator: new regime slabs for FY 2025-26. Update `SLABS` in `js/app.js` if rates change.
- GST rates: 0 / 5 / 18 / 40% (structure effective 22 Sep 2025).
- Compliance tracker due dates are standard statutory dates and do not reflect extensions.
