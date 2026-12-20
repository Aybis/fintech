# Maya Wallet

A local-first wallet demo and interactive showcase built with React 19, Vite 8, Tailwind CSS 4 and shadcn/ui. Browse 36 screens in two themes and ten flows, or open the wallet to try simulated payments, cards, savings, budgets and investing.

## Run

Use Node 22.12 or newer in the Node 22 line, or Node 24. From the project root run

```sh
npm ci
npm run dev
```

For the production PWA, run

```sh
npm run check
npm run preview
```

Open the localhost URL Vite prints. The development server intentionally leaves the service worker disabled. The production build includes the PWA manifest, icons, app shortcuts, update prompt and offline cache. Serve the contents of `dist/` over HTTPS at the site root. For a subdirectory such as GitHub Pages, build with `npm run build -- --base=/fintech/` and serve at that same path. Avoid long-lived HTTP caching for `sw.js` and `index.html`.

## Install and test offline

Open the production site once while connected. The download icon in the header opens installation options. On iOS use Safari’s Share menu and choose Add to Home Screen. On browsers with an installation prompt, confirm installation there. Once the service worker is ready, disconnect or stop the preview server and reload. Open the wallet and try a transfer. The wallet and QR tools work offline. When a new version is ready, finish any draft payment before choosing Update Maya.

## Project structure

- `src/components/ui` contains the shadcn/ui primitives. The registry settings are in `components.json`.
- `src/components/atoms` provides avatars, buttons, balances and fields.
- `src/components/molecules` composes rows, navigation, transactions and installation controls.
- `src/components/organisms` contains the carousel, gallery and flow viewer.
- `src/components/templates` renders the same React screens as inert previews and an interactive phone.
- `src/pages` groups the screens by wallet feature.
- `src/lib` contains catalog data, utilities and transaction rules. The wallet uses integer cents.
- `src/hooks` manages shared data and navigation context.
- `src/styles` defines the themes and phone layouts alongside Tailwind utilities.
- `tests` exercises balances, limits, transfers, rewards, requests and both themes. `npm run check` also builds and checks the manifest, icons and offline asset list.

## Demo data

Use fictional details. No real transactions, bank connections, authentication or trades take place. Chart trends and currency rates are illustrative. Scheduled payments require manual confirmation. Receipt and QR previews include examples. Wallet data and appearance preferences are saved as `maya3` in localStorage for the current origin. Different domains or ports have separate data. Use **Profile → Reset demo** to start over.

The header theme button changes the whole showcase and wallet. The gallery tabs and Profile switch can change the wallet independently. The carousel supports drag, touch, pause and arrow keys. The wallet viewer supports Escape and previous or next screen controls.

The root project replaces the original standalone HTML workflow. It does not depend on any earlier prototype files.
