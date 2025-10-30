# Samsung TV Shell

Hosts the React+TypeScript app (like LG's `lionsgate-web`) inside a Samsung Tizen TV wrapper (like LG's `LionsgatePlayTV`).

## Configure
- Edit `appconfig.json`:
  - `env`: `development` or `production`
  - `devUrl`: dev server, e.g. `http://<your-ip>:5173`
  - `prodUrl`: set to `./www/index.html` if embedding built files
  - `whitelistOrigins`: add your dev/prod origins

## Run (Dev)
1. Start the React app (from `lionsgate-web`).
2. Set `devUrl` and `env: development` in `appconfig.json`.
3. Install this app to the TV.

## Package (Prod)
1. Build the React app.
2. Copy build into this app:
   - `./scripts/sync.sh /path/to/build-or-dist`
   - or without args if default LG path is used
3. Set `env: production` and `prodUrl: ./www/index.html`.
4. Package/sign with Tizen Studio.

## Bridge
- Host → App: `{ type: "HOST_READY" }` after iframe loads.
- App → Host: send `"LGPTV_APP_READY"` or `{ type: "APP_READY" }` when ready, to show the iframe.
- TV keys are forwarded as `{ type: "TV_KEY", key, code, ... }`.
- Host focuses the iframe on load so `keydown` works if the app listens to window events.
