# Security Operations Stack Explorer

Static React app (no backend, no data collection, no sign-in) explaining Defender for Endpoint, Defender XDR, Defender for Cloud, ISOC, Microsoft Sentinel, Security Copilot, Microsoft Perception, Entra Suite and Agent 365.

## Run locally
    npm install
    npm run dev

## Build
    npm run build      # output in dist/

## Host on Azure Static Web Apps (recommended)
Option A – Portal + GitHub: push this folder to a GitHub repo, create a Static Web App in the Azure portal,
choose the repo, build preset "React" / "Vite", app location "/", output location "dist".

Option B – CLI with the prebuilt dist/ folder:
    npm install -g @azure/static-web-apps-cli
    swa deploy ./dist --env production --deployment-token <token from the Static Web App's Overview page>

Option C – Azure Storage static website: enable "Static website" on a storage account and upload the contents of dist/ to the $web container.

## Host on GitHub Pages
1. Create a GitHub repo and push this folder to its main branch (include the .github folder).
2. In the repo: Settings > Pages > Source: "GitHub Actions".
3. The included workflow builds and publishes on every push. Site URL: https://<account>.github.io/<repo>/
The build uses relative paths, so it works under any repo name. staticwebapp.config.json is Azure-only and is ignored by GitHub Pages.

## Editing content
All text lives in src/data/ (stack.ts, simulation.ts, paths.ts, deploy.ts). No code changes needed to update facts, prices or steps.

## Before going public
Content is reference material drawn from Microsoft public documentation (late 2026). Prices, inclusions and preview status change often – review before publishing externally.
