# Becomes

Becomes is a website generation workspace built with Next.js.

## Project layout

- `src/app/` — routes, layouts, API endpoints, and development pages
- `src/components/` — shared interface components
- `src/engine/` — generation, design, provider, and rendering logic
- `src/lib/` — shared utilities and catalogs
- `tests/` — unit and end-to-end tests, plus fixtures
- `config/` — Vitest and Playwright configuration
- `docs/` — project notes, design references, and reports
- `scripts/` — maintenance and experiment scripts
- `archive/` — local templates and reference material, excluded from Git

Next.js and package manager files that tools discover from the project root stay there, alongside environment files and project instructions.

## Development

Install dependencies with `pnpm install`, then start the dev server with `pnpm dev`.

Run unit tests with `pnpm test`, end-to-end tests with `pnpm test:e2e`, and lint with `pnpm lint`.

## Zero-cost deployment

Use Vercel Hobby for a personal, non-commercial deployment. The built-in subdomain works without buying a domain. Configure server-side environment variables on the hosting project.

### Push the project to GitHub

Use the repository root, the folder containing `package.json`, `src/`, and `pnpm-lock.yaml`. Keep `public/`, `config/`, the root project configuration, and `.env.example` in Git. Git ignores local credentials, downloaded dependencies, build output, and the local reference archive.

For an existing checkout of [Becomes](https://github.com/Aditya-Karmalkar/Becomes), run these commands from the project root in PowerShell. Review the staged file list before committing.

```powershell
git add -A
git diff --cached --name-only
git commit -m "Describe your changes"
git push
```

### Import the repository into Vercel

1. In your personal Hobby account, choose **Add New → Project**, connect GitHub, and import the Becomes repository.
2. Select **Next.js** as the framework preset. Leave **Root Directory** at the repository root (`.`) and leave the install, build, and output settings on their defaults. Vercel installs dependencies from the pnpm lockfile.
3. Under **Environment Variables**, add `OPENROUTER_API_KEY` with the value from your local `.env`. Enable it for Production and also for Preview if branch previews need generation. Keep the key server-side. To change it later, use **Project → Settings → Environment Variables** and redeploy.
4. Deploy, open the assigned `*.vercel.app` URL, and test generation and a canvas edit. Keep Fluid Compute enabled for the generation endpoint. Future pushes to `main` trigger production deployments.

[Vercel Git deployments](https://vercel.com/docs/git) · [Environment variables](https://vercel.com/docs/environment-variables) · [Function duration](https://vercel.com/docs/functions/configuring-functions/duration)

### Free provider configuration

- For a no-card text provider, create a key in a Groq Free organization and keep it on that plan. Add `GROQ_API_KEY` and `BECOMES_GROQ_FREE=1` to Vercel's Production environment, then redeploy. Visitors use the server's quota without an account or API key. The flag records your confirmation because the app cannot verify the organization's billing tier through the inference key. Disable the flag before upgrading the organization. [Groq billing](https://console.groq.com/docs/billing-faqs)
- For optional Cloudflare text generation, use a Workers Free account and set `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and `BECOMES_CLOUDFLARE_TEXT_FREE=1` in Vercel. Create an account-scoped Workers AI token from **Workers AI → Use REST API**. Text uses GPT-OSS 20B for planning and GPT-OSS 120B for composition. Disable the flag before moving the account to Workers Paid. [Workers AI setup](https://developers.cloudflare.com/workers-ai/get-started/rest-api/) · [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- Keep `OPENROUTER_API_KEY` from an unfunded account as a backup. Hosted routing tries enabled Groq, then enabled Cloudflare, then OpenRouter with a zero-price ceiling. If providers are unavailable, Becomes can use a built-in composition for supported briefs.
- The site can use its bundled background styles without image credentials. For FLUX.1 Schnell, confirm the Cloudflare account uses Workers Free, set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`, then enable `BECOMES_CLOUDFLARE_FREE=1`. The flag records this operator choice. The app cannot verify the account's billing plan from an inference token. If the account changes plans, leave this flag disabled.
- Keep provider credits and automatic top-ups disabled. Production bypasses Gemini, legacy NVIDIA inference, and the optional NVIDIA image-and-vision pass. SVG artwork can ship as a static asset.

Set `BECOMES_FREE_ONLY=1` in development to exercise the same routing policy locally.
