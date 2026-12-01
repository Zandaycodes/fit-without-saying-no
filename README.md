# Fit Without Saying No — The Planner
A local-first ebook companion for A. K. Das. All six planner screens work without an account. Personal profiles, diary entries, custom foods, weights and shopping ticks stay in this browser’s localStorage. No analytics, cookies or remote fonts. If storage is blocked or full the app keeps working in memory and offers export. Device storage is not encryption; export a backup before changing origin or clearing browser data.

## Run and test
Use Node 24 or later. `npm ci`, `npm test`, `npm run build`. Serve `dist/` over HTTP(S), not file://. `npm run preview` is for local review. The build creates a relative-path, deploy-anywhere release with all fonts, food data, image assets, a manifest, and a content-hashed offline precache. After a complete first online visit the service worker makes every tab available offline. Service workers need HTTPS or localhost. No environment variables are needed to build or run the static release.

## Free static deployment
**Get the files:** Open **Data & backups** in the planner footer. Choose **Static app** for a deploy-ready ZIP, or **Full project** for the TypeScript source, original ebook data, tests, fonts and this guide. No personal data is in either download. Extract the static ZIP into a folder called `dist`; `index.html` should be directly inside it, not inside a second nested folder.

### Cloudflare Pages — Direct Upload
1. Build locally or extract the **Static app** download.
2. Sign in to Cloudflare and open **Workers & Pages**.
3. Choose **Create application** and select the **Pages** option, not a Worker.
4. Choose **Direct Upload / Upload assets**. Pick a project name you intend to keep.
5. Upload the contents of `dist/` with `index.html` at the root.
6. Click **Deploy**. Open the production project address, not a deployment-specific preview.
7. For updates, open this same project, create a new production deployment and upload the new `dist/`.

### Netlify — Drop
1. Sign in to Netlify. Open **Add new project → Deploy manually**, or visit Netlify Drop.
2. Drag the complete `dist` folder into the drop area. Wait for the deployment to finish.
3. Open the production address. Visit all tabs, log a food, refresh, and test the app offline.
4. Choose a permanent project name before distributing the ebook. Keep the project in your account.
5. To update, open the **existing project → Deploys** and drop the rebuilt folder there. Do not create a new project for an update.

**GitHub Pages:** publish the contents of `dist/` at the root of a `gh-pages` branch, then choose Settings → Pages → Deploy from a branch → gh-pages / root. Use the project site URL. Vite base `./` and same-directory assets work under a repository prefix. No router redirects needed.

**Keep the URL stable:** Keep the project and account, keep the same name, and deploy updates into that project. A domain you control is the most portable address; renew it and point it at your host. Do not publish preview links. The origin scopes on-device records, so back up and import if migrating domains. Hosting providers cannot promise a URL will remain free forever.

**Hosted publishing layer:** The supplied Vercel preview can read public book metadata from `api/edition.js`, backed by the `planner_edition` table (`id`, `author`, `subtitle`, `kettle_tip`). No user data is sent. The publisher-only PUT requires a server-held publishing credential; the reader has no write controls. A published snapshot in `public/api/edition.json` is bundled so the downloadable static release needs neither that endpoint nor Supabase. The service worker uses this snapshot offline. Do not upload `.env`, `api/`, or source files to a static host; only upload `dist/`.

## Data provenance and verification
`src/data/content.json` is the supplied ebook attachment, unchanged. Plan menus, macros, swaps, groceries and flex allowances come from it. Catalogue facts are rounded IFCT 2017 (ICMR–NIN) food energy and protein values. The measured IFCT reference values are not brand or recipe-specific. Reference: T. Longvah et al., Indian Food Composition Tables 2017, National Institute of Nutrition, Hyderabad; https://www.nin.res.in/ebooks/IFCT2017.pdf. Machine-readable transcription: https://github.com/nodef/ifct2017/blob/main/compositions/index.csv. `python scripts/prepare-foods.py /path/to/index.csv` regenerates the reference foods. Energy is kJ per 100 g divided by 4.184, scaled to the serving weight; protein is scaled from grams per 100 g. Local aliases aid search. Raw or dry figures describe ingredient weights, not cooked bowl weights. Kettle-friendly includes ready-to-eat foods; raw pulses require proper cooking. Unrated budget tiers are explicit. The JSON uses a top-level `_comment` because real comments would make JSON invalid.

### Twenty least certain entries to verify before selling
The following ebook portions depend especially on restaurant size, oil, water and recipe. Verify against the actual serving or packet, rather than presenting them as laboratory-tested recipes:
1. Pizza slice — slice size, cheese and crust.
2. Burger — fillings and sauces.
3. Garlic bread (2 pieces) — butter and size.
4. Samosa — frying and size.
5. Large fries — serving weight and oil.
6. Fried chicken meal with fries and drink — meal composition.
7. Restaurant biryani plate — portion, oil and meat.
8. Butter chicken or paneer with naan — different dishes share one allowance.
9. Noodles or creamy pasta — recipe and sauce.
10. Gulab jamun — size and syrup.
11. Ice cream scoop — scoop weight and fat.
12. Brownie with ice cream — two varying portions.
13. Cola 330 ml — sweetener formulation.
14. Milkshake — milk, syrup and extras.
15. Bubble tea — cup and toppings.
16. Dal (mess, thin) — dilution and tadka.
17. Rajma / chole (mess) — legume-to-gravy ratio.
18. Sabzi (mess) — oil and vegetables.
19. Roti (mess/tiffin) — flour and size.
20. Idli (canteen) — batter and piece weight.

Craving protein is not supplied: it is stored as null and marked “not listed”, never invented. Diary protein then shows a known subtotal. A Day 7 flex placeholder uses the ebook’s explicit kcal/protein allowance; replace it with what was actually eaten. Grocery amounts and diet-specific notes are estimates. The calculator rounds only at display time and matches the nearest template using the unrounded on-plan goal.

## Safety, backups and accessible use
Under-18s and users checking the safety box see no calculator, diet, diary or trend results; the editable profile is available so erroneous details can be corrected. Backups preserve a currently active safety flag. CSV is a reporting format (total kcal and protein per logged quantity); JSON is the lossless restore format. JSON import previews counts, validates limits and merges stable entry IDs; matching IDs take the incoming value. Settings are restored, not accumulated. Two confirmations are required to clear saved records. Manual weigh-ins must be 20–300 kg. Weekly averages omit unlogged days. Arrow keys, Home and End change tabs. The interface supports system/light/dark appearance and reduced motion.

Poppins and Caveat are self-hosted under the SIL Open Font License, included in `public/fonts`. Hero illustration created for this planner.

## Verification
The tested release contains 202 IFCT reference foods, 20 supplied plan foods and 15 cravings. A local Lighthouse 12.8.2 mobile audit with gzip static serving measured **98 performance / 100 accessibility / 100 best practices / 100 SEO**. Total application JS, including lazy tabs, is about **130 KB gzipped**. Scores can vary between runs and hosts.

`python tests/browser.py` checks all six tabs at 320, 360, 390, 412, 600, 768, 820, 1024, 1280, 1440 and 1920 px, plus landscape; plan/diary/flex flows, private storage fallback, import preview, CSV export, safety gating, and offline cold navigation under a repo subpath. Requires Python Playwright with Chromium installed. `python tests/audit.py /path/to/lighthouse` runs an independent audit against the built release.

`npm test` covers book formulas, path offsets, protein ranges, search/aliases, CSV quoting and round trips, weekly trend boundaries, and backup handling. `npm run build` typechecks strict TypeScript and produces the PWA. Lighthouse scores depend on browser, host, network and hardware; no guaranteed or fabricated score is claimed.
