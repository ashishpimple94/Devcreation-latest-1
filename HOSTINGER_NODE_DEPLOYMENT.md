# Dev Creation — Hostinger Node.js auto-deployment

Use Hostinger **Node.js web apps**, not the static HTML/Git website deployment option. Both applications live in the same GitHub repository, but run as separate websites. Keep the existing backend, MongoDB, Redis and uploaded files in place unless a backend migration is explicitly planned.

## Repository

- Repository: `ashishpimple94/Devcreation-latest-1`
- Branch: `main`
- Package manager: npm
- Runtime: Node.js 22 (or Node.js 20 if the hosting plan requires it)
- Auto-deployment: On for each website

## App settings

| Setting | Storefront | Admin panel |
| --- | --- | --- |
| Website/domain | `devcreation24.in` | `admin.devcreation24.in` |
| Root directory | `app/frontend` | `app/admin-panel` |
| Framework | Next.js | Next.js |
| Build command | `npm run build` | `npm run build` |
| Output directory | `.next` | `.next` |
| Entry file (if requested) | `server.js` | `server.js` |
| Start command (if requested) | `npm start` | `npm start` |

The `server.js` entrypoints use the port provided by Hostinger and bind to `0.0.0.0`. Do not set `DEVCREATION_BUILD_MODE=export` for either Node.js app. The default Next.js build runs as a server rather than generating HTML-only output. If a custom preset is needed, choose **Other** and enter the build and entry settings above.

If the installer requires the npm workspace lockfile, select `app` as the root directory (it contains `package-lock.json`), use `npm run build --workspace frontend` / `npm run build --workspace admin-panel`, output `frontend/.next` / `admin-panel/.next`, and entry `frontend/server.js` / `admin-panel/server.js`, respectively.

### Alternative: if hPanel keeps the root directory at `./`

The repository-root build command now defaults to the storefront instead of the backend. The following npm scripts install the dependencies using `app/package-lock.json`, then build only the selected Next.js app:

| Setting | Storefront | Admin panel |
| --- | --- | --- |
| Framework preset | Other | Other |
| Root directory | `./` | `./` |
| Build command | `npm run build` | `npm run build:admin` |
| Output directory | `app/frontend/.next` | `app/admin-panel/.next` |
| Entry file | `app/frontend/server.js` | `app/admin-panel/server.js` |

The previous repository-root default built `app/backend/dist`, causing a missing output directory error when the output was set to a Next.js directory. Backend deployments from the repository root must now explicitly choose `npm run build:backend` and `app/backend/server.js` (output `app/backend/dist`), or keep their existing separate backend application root. Do not change the existing live backend deployment when setting up the storefront/admin.

The backend no longer runs `tsup` as an npm `postinstall` hook: installing dependencies for the storefront or admin must not build the unrelated backend. Backend deployments must explicitly run their own build command before starting. If hPanel uses `app` rather than `./` or the individual app folder as the root, use `npm run build:frontend` or `npm run build:admin` and paths relative to `app` (`frontend/.next`, `frontend/server.js`, or their admin equivalents). Set `NPM_CONFIG_INCLUDE=dev` in hPanel if installing build dependencies with `NODE_ENV=production`.

### Backend fallback if the Build command dropdown only has None

Use repository root `./`, framework **Other**, runtime Node.js, package manager npm, build command **None**, entry file `app/backend/server.js`, and output directory `app/backend/dist` if the field is available (otherwise leave it blank for source publishing). Set `DEVCREATION_DEPLOY_TARGET=backend` in this backend site's build environment, along with its existing backend environment variables. The repository-root `postinstall` hook then invokes the explicit backend build during npm install. The logs must show `[deploy] backend deployment target` followed by `CJS Build success`. After deployment, check `/api/health` and runtime logs. If hPanel does offer a normal build command, use `npm run build:backend` instead and omit the target variable.

If hPanel cannot resolve the nested storefront/admin package directory or only offers **None** for their build command, the same repository-root fallback supports `DEVCREATION_DEPLOY_TARGET=frontend` (entry `app/frontend/server.js`) and `DEVCREATION_DEPLOY_TARGET=admin` (entry `app/admin-panel/server.js`). Set only the target matching the website, use npm, and leave the build command as None to avoid running the same build twice. Prefer the standard explicit build configuration when available.

## Environment variables

Add the existing public API URL to both apps in hPanel before building:

```dotenv
NEXT_PUBLIC_API_URL=https://lightseagreen-donkey-692988.hostingersite.com/api
NEXT_PUBLIC_SOCKET_URL=https://lightseagreen-donkey-692988.hostingersite.com
NODE_ENV=production
```

For the admin panel also add:

```dotenv
NEXT_PUBLIC_STOREFRONT_URL=https://devcreation24.in
```

The API URLs are copied from the project's existing production configuration; verify that the existing backend is healthy before switching either live domain. `NEXT_PUBLIC_*` values are public and are embedded at build time. Do not add database credentials or JWT secrets to the frontend/admin environment. Keep the backend CORS allowlist configured for both HTTPS domains (and any existing necessary origins).

If prerendering reports `Cannot read properties of null (reading 'useContext')` or a `next/document` Html error with both development and production Next.js runtimes in the stack, use the repository's `npm run build` (or `npm run build:admin` at the repository root), not a raw `next build` command. The build entrypoints force `NODE_ENV=production` and verify that Next.js and React DOM resolve the same pinned React 18.3.1 installation. The root deployment commands use a clean, hoisted npm workspace install from the committed lockfile. Remove any hPanel `NODE_ENV=development` setting. The build log should print `[build] NODE_ENV=production` and the resolved React versions before running Next.js.

## Hostinger setup

1. Open the website dashboard in hPanel. For an existing Node.js site, use **Change repository** or **Deploy from Git**. For a new one, add a **Node.js web app** and choose **Deploy from Git**.
2. Authorize the Hostinger GitHub integration for `Devcreation-latest-1` and select `main`.
3. Apply the appropriate app settings and environment variables from the table. Prefer testing on a temporary domain before replacing a live deployment; keep existing site and database backups.
4. Deploy the storefront and the admin panel independently. Check runtime logs, login, product listing, dynamic product/order routes, admin login, and cart/checkout.
5. Enable **Auto-deployment** separately on both websites. Future pushes to `main` trigger Hostinger deployments. The old AWS SSH job in GitHub Actions is restricted to the original `Devcreation-latest` repository; the new repository still runs build validation.

No manual ZIP upload is required after Git integration is set up. Hostinger's GitHub integration handles automatic deployment; no duplicate SSH deploy workflow is needed.

## Legacy HTML redirect

The original root HTML files are archived under `docs/legacy-static/` for reference. Never deploy them as the website entry point. If opening `devcreation24.in` redirects to `/dev-creation-candles.html`, the domain is still serving the old static site (or a cached redirect). Deploy the Node.js storefront from `app/frontend`, not the repository root as an HTML website. The Next.js server redirects `/dev-creation-candles.html` and `/index.html` to `/`, and `/our-story.html` to `/our-story/`. Verify the live website in a private browser window after deployment.

If the site returns **403 Forbidden**, verify that the website is a Node.js web app and the latest deployment succeeded. Hostinger generates its own `public_html/.htaccess` to route traffic to the deployed Node.js application. The old static HTML `.htaccess` files have been archived in `docs/legacy-static/` and must not be copied into either Node app's `public` folder. They assumed `index.html` existed and could override Hostinger's Node routing. If you see an old static rewrite in the live `.htaccess` after a successful redeployment, back up the file and use Hostinger's Node app deployment controls/support to restore its generated routing. Do not remove working server-managed routing or change DNS/database settings to troubleshoot this error.

Official references:
- https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/
- https://www.hostinger.com/support/how-to-deploy-monorepos-with-npm-yarn-or-pnpm-on-hostinger/
