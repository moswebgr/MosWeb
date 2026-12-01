# MosWeb

MosWeb is an independent technology blog featuring practical guides, tutorials, and explainers about Windows, Windows PE (WinPE), Linux, software, and web development.

## Website

https://mosweb.gr

## Topics

- **Windows & WinPE** — Windows Preinstallation Environment, bootable media, customization, deployment, and troubleshooting.
- **Linux** — Live USBs, distributions, and getting started.
- **Web Development** — JavaScript, frameworks, and modern web concepts.
- **WordPress** — Website maintenance and security.
- **Mobile** — Android and iOS development topics.

## Technology

- React
- Vite
- JavaScript
- HTML5
- CSS3

## Local development

```bash
git clone https://github.com/moswebgr/MosWeb.git
cd MosWeb
npm install
npm run dev
```

## Production build

```bash
npm run build
```

## Author

Vasilis Moskofidis

Website: https://mosweb.gr


## Content management system

The admin panel is available at `/admin`. It uses Supabase Auth, Postgres and Storage.

### Required setup

1. Create a Supabase project and copy its Project URL and publishable API key.
2. Run `supabase/migrations/20261201000100_create_blog_cms.sql` in the Supabase SQL Editor.
3. Create the first administrator in Supabase Authentication. In that user's **app_metadata**, set `role` to `admin`. Do not put this role in user metadata.
4. Add these environment variables to Vercel for Production, Preview and Development:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
5. Redeploy the Vercel project.

For local development, copy `.env.example` to `.env.local` and fill in the same values.

The public blog continues to show its built-in starter articles and automatically adds published CMS articles. Drafts are visible only inside the authenticated admin panel. Never add a Supabase service-role key to frontend environment variables.
