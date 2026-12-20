# Maya

Download [Maya.html](outputs/Maya.html) and open it in your browser. Drag the carousel, choose a phone to explore it, and use Escape or the close button to return. To browse the screen collection use Screens. To try a sequence use Flows.

## Appearance

The moon or sun in the header switches the page and the wallet together. Use Light mode or Dark mode in Screens to change only the wallet, including previews and flows. The same option is available under Profile inside the wallet. Preferences are saved in browser storage along with local demo data.

## Demo data

Use fictional information. No real transactions, authentication, or bank connections are made. Financial data, receipts and example charts are illustrative. Monthly totals cover one sample period. Schedules require manual confirmation. Profile includes Reset demo.

## Build

From the repository root, use Node 22 and run the following commands.

```sh
cd work
npm ci
node build.mjs
```

 The result goes to ../outputs/Maya.html. The build bundles the font, avatars, icons, CSS and scripts for offline use.

- app.js contains the wallet and its local state.
- view contains the wallet markup and styles.
- gallery.js contains the carousel, preview routes, viewer and appearance controls.
- gallery.css contains the showcase styles.
- build.mjs generates the standalone file.
