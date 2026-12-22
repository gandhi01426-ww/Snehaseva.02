# Sneha Seva

An offline-capable React and Vite workspace for preparing public-service requests. This delivery includes local drafts and an outbox. It does not connect to Supabase or submit applications to government portals.

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Development mode does not install the offline service worker.

## Production and offline testing

```sh
npm test
npm run build
npm run preview
```

Open the preview URL while online. Wait for the service worker to install in the browser's Application panel. Then switch the browser to offline mode, reload the same origin, and open a service. Save a draft, review a completed form and save it to the outbox. Visit Application Status and reopen the application after refreshing. The outbox remains local until a backend integration is implemented.

The production worker caches the app shell and built assets. It needs HTTPS or localhost. Browser storage can be cleared or evicted; local data is not encrypted by the app. Use test data in shared environments. Uploaded files are stored locally in IndexedDB. Avoid Aadhaar numbers, OTPs, biometrics and unnecessary sensitive documents.

Previous localStorage drafts can be imported from Application Status. Original copies are retained. Some old fields appear under Original draft details and need manual review.

## Deployment

Build with `npm ci && npm run build` and publish `dist/` on an HTTPS static host. Configure SPA fallback to `index.html` for application routes. The included Vercel configuration provides this fallback. Visit the deployed site online once before testing offline. The build assumes deployment at the origin root.

## Structure

- `src/services.js` contains configurable preparation fields and validation.
- `src/database.js` stores applications and outbox entries transactionally in IndexedDB.
- `src/legacy.js` imports previous local drafts on request.
- `vite.config.js` generates the production service worker.
- `tests/forms.test.js` tests schemas, conditional fields and validation.

## Integration limits

Supabase authentication, database schema, role-based operator access, remote status refresh and automatic upload are not implemented in this delivery. The operator page explains this limitation. Pending Sync means the record is queued locally. There is no verified government submission status. Connecting a production backend and establishing authorized access require a separate integration.

## Official handoff

The preparation fields are configurable examples and are not a statement of mandatory government requirements. Confirm current requirements with the official service before applying.

- PAN services — https://www.protean-tinpan.com/services/pan/pan-index.html
- Aadhaar services — https://uidai.gov.in/
- Aadhaar centres — https://www.uidai.gov.in/en/aadhaar-seva-kendra
- Andhra Pradesh MeeSeva — https://ap.meeseva.gov.in/
- Andhra Pradesh integrated certificate kiosk manual — https://gramawardsachivalayam.ap.gov.in/GSWS/downloads/MeeSevakiosk2/Revenue/MEESEVA%20User%20Manual%20for%20KIOSKS%20Ver%201.5%20MeeSeva%20End%20-%20%20Integrated%20Caste%20Service.pdf

Official portals handle actual applications, authentication and appointments. No government API credentials are included.
