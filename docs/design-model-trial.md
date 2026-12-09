# Design model trial and backgrounds

Becomes automatically selects design guidance and, where available, one screenshot from its built-in library. Users enter a brief and may choose a design direction. The composer receives the screenshot when it supports images. Text-only providers still receive design guidance. Screenshot files are server assets used for analysis.

## Use OpenRouter

Create a key at [OpenRouter Keys](https://openrouter.ai/keys) and add it to the project's ignored `.env.local`:

```dotenv
OPENROUTER_API_KEY=your-key
```

Restart the development server. Becomes tries [Nemotron 3.5 Super VL Free](https://openrouter.ai/nvidia/nemotron-3.5-super-vl:free) for page composition and falls back to the configured providers if the request fails. Set `OPENROUTER_COMPOSER_MODEL=google/gemma-4-31b-it:free` to retry [Gemma 4 31B Free](https://openrouter.ai/google/gemma-4-31b-it:free). Both variants are free. The existing fast providers run first for planning and datasets, so they conserve the OpenRouter quota.

The public reference sites contribute notes about their structure and presentation. The reference library uses those notes without fetching or copying the original sites during generation. Workspace and documentation routes can receive their own layout guidance on a multi-page site.

## Repeat the comparison

Run from the repository root in PowerShell with an NVIDIA API key configured in `.env`.

```powershell
$env:BECOMES_TRIAL_REFERENCE = 'C:/path/to/reference.png'
$env:BECOMES_TRIAL_MODELS = 'nemotron,mistral'
$env:BECOMES_TRIAL_IMAGE = 'off'
pnpm exec vitest run --config scripts/vitest.bench.config.mjs scripts/design-model-trial.bench.ts
```

The trial holds the brief, plan, dataset, variation seed, and reference image fixed. It writes results to `.next/design-model-trial`. Successful drafts appear at `/dev/design-lab` in development. A model that returns no complete page is recorded in the terminal and omitted from the visual review. To check automatic reference selection, use `BECOMES_TRIAL_REFERENCE=auto` and `BECOMES_TRIAL_MODELS=nemotron`.

## Generate backgrounds with Cloudflare

Set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in `.env` with access to Workers AI. Becomes uses FLUX.1 Schnell when both are configured. A Workers Free account can generate within its daily allocation. Use a free account if you want usage to stop at the allocation.

Restart the development server after setting credentials. In the brief, ask for a specific background treatment, such as a softly lit warehouse at dawn behind the product panel. Becomes generates the scene separately from the interactive interface.
