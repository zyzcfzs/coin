# Coin Toss

A pocket collection of 20 illustrated world coins. Flip a coin, inspect both sides, and track your results. The app uses plain HTML, CSS, JavaScript and SVG. All artwork and fonts are included. It needs no package manager, build step, remote API or internet connection to play from disk.

## Open it offline

1. Extract the entire ZIP and keep the folder structure intact.
2. Open `index.html` in a current browser with JavaScript enabled.
3. Tap the coin or **Toss coin**. On a keyboard, press **Space** when no control has focus. A focused button keeps its normal keyboard behavior.

A new browser starts on **CNY · 1 Yuan** with sound off. Turn on sound for a short synthesized metallic clink. Enable reduced motion in the operating system to replace the toss with a brief fade.

Swipe the collection, use its arrows, or select **All 20** to see the full collection and individual toss counts. The currency button above the coin opens the same picker. **View sides** shows the heads and tails designs without logging a toss. The initial face is a preview.

## Publish with GitHub Pages

1. Create a repository and put the **contents** of the extracted project folder at the root of the `main` branch. Check that `index.html` and `sw.js` are at that root, with the `icons` and `fonts` folders alongside them.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**.
3. Select **main** and **/(root)**, then **Save**. Open the HTTPS address shown by GitHub once deployment finishes.
4. On each device, visit the page while online and wait for **Offline ready**. Disconnect and reload that address to check offline use. The browser may also offer installation or Add to Home Screen.

All URLs are relative, so the same files work at a domain root or in a Pages project subdirectory. See [GitHub’s publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

### Offline behavior and updates

On a hosted visit, the service worker preloads the application shell, icons, landscape and fonts. It answers matching requests from its own cache first. The indicator appears after activation. Clearing site data, private browsing restrictions or storage eviction may require another online visit. The browser needs a [secure context](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts) for service workers, normally HTTPS or localhost. Ordinary HTTP can still serve the page.

Direct file use skips the service worker and manifest registration. All files are already on disk. Some browsers restrict local file storage or fonts. When storage fails, the app displays a notice and keeps new results in the open tab.

For an optional local hosting test, run `python3 -m http.server 8000` inside the extracted folder, then open [localhost](http://localhost:8000/). Python is only a convenient development server.

When changing the app, update the `shell` list in `sw.js` for added or renamed assets and increment the version at the end of `cacheName`. Deploy the files together. Open the updated site online, close all open tabs for that app and reopen it so the new worker can take control. Statistics are stored separately from the asset cache.

## Fairness and storage

Each accepted toss requests one fresh byte from [Web Crypto](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues) and keeps its lowest bit.

```js
const side = crypto.getRandomValues(new Uint8Array(1))[0] & 1;
```

The 128 even values give heads and the 128 odd values give tails. Each side has probability 1/2 on every toss. Short runs can be uneven. If the secure random source is unavailable, the app reports the problem and records nothing.

The app records the result before starting any motion. Separate random values control the height, direction, wobble, duration and damping. From the displayed face, an even number of half-turns keeps that face up and an odd number changes it. The final pose is always set from the recorded result. Input is locked while the coin is in flight.

Statistics cover all currencies together. The last eight outcomes appear newest first, and **View all** opens up to 50 results with local dates, times and currency codes. Switching coins preserves streaks. **Reset → Reset stats** clears every count and history entry after confirmation. The selected currency and sound setting are retained.

Browser storage keys are `coin-toss.v1` and `coin-toss.v1.prefs`. Results stay on the device and do not sync across browsers or origins. A file copy and a hosted copy will normally have separate histories. The app sends no analytics or toss records to a server.

## Currency selection and artwork

The collection uses worldwide foreign exchange turnover in April 2025 as the liquidity measure. See the [BIS Triennial Survey, Table D11.3](https://data.bis.org/topics/DER/tables-and-dashboards/BIS%2CDER_D11_3%2C1.0) and [the ranked turnover table on page 41](https://www.finextra.com/finextra-downloads/newsdocs/working-paper-1385-competing-rails-crossborder-payments-banks-fintechs-and-stablecoins.pdf#page=48). This places TWD in the top 20 and TRY outside it. CNY comes first in the picker for convenience.

The denomination is the largest in the issuer’s regular circulation range. Collector-only pieces, bullion and exceptional high-value issues are excluded. The US dollar coin is eligible even though it is uncommon in change. Mexico includes the [current 20-peso C1 denomination](https://www.banxico.org.mx/banknotes-and-coins/currently-banknotes-and-coins.html), represented by a circulating Veracruz commemorative.

The two faces are original, simplified SVG interpretations of representative issues. Their portraits, heraldry, relief, edge patterns and inscriptions are stylized. They are illustrations for the app and have no monetary value. Each currency code below links to a design or denomination reference.

| Code | Currency | Coin | Heads | Tails |
| --- | --- | --- | --- | --- |
| [CNY](https://www.pbc.gov.cn/rmyh/2019rmb/RMB2019.pdf) | Chinese yuan | 1 yuan | Bank name and denomination | Chrysanthemum |
| [USD](https://www.usmint.gov/learn/coins-and-medals/circulating-coins/dollar-coins) | US dollar | 1 dollar | Sacagawea and child | Soaring eagle |
| [EUR](https://www.ecb.europa.eu/euro/coins/html/de.en.html) | Euro | 2 euros | German eagle | Common European map |
| [JPY](https://www.mof.go.jp/english/policy/currency/coin/circulating_coins/list.htm) | Japanese yen | 500 yen | Paulownia | Numeral and foliage |
| [GBP](https://www.royalmint.com/collect/collector-resources/designs-and-specifications/two-pound-coin-designs/) | British pound | 2 pounds | Elizabeth II | Technology rings |
| [CHF](https://www.snb.ch/en/the-snb/mandates-goals/cash/coins) | Swiss franc | 5 francs | Alpine herdsman | Shield and branches |
| [AUD](https://www.ramint.gov.au/collect/national-coin-collection/circulating-coins/two-dollars) | Australian dollar | 2 dollars | Elizabeth II | Aboriginal elder and Southern Cross |
| [CAD](https://www.mint.ca/en/discover/canadian-circulation/2-dollars) | Canadian dollar | 2 dollars | Elizabeth II | Polar bear |
| [HKD](https://www.hkma.gov.hk/media/eng/doc/key-functions/monetary-stability/notes-and-coins/Leaflet_e.pdf) | Hong Kong dollar | 10 dollars | Bauhinia | Bilingual value |
| [SGD](https://www.mas.gov.sg/currency/circulation-currency/circulation-currency-coins) | Singapore dollar | 1 dollar | National arms | Merlion |
| [INR](https://www.rbi.org.in/scripts/FS_Overview.aspx?fn=2753) | Indian rupee | 20 rupees | Lion capital | Grain and value |
| [KRW](https://www.bok.or.kr/eng/main/contents.do?menuNo=400113) | South Korean won | 500 won | Crane | Value and bank name |
| [SEK](https://www.riksbank.se/en-gb/payments--cash/notes--coins/coins/valid-coins/10-krona-coin/) | Swedish krona | 10 kronor | Carl XVI Gustaf | Three crowns |
| [MXN](https://www.banxico.org.mx/banknotes-and-coins/20-peso-coin-commemorative-.html) | Mexican peso | 20 pesos | National arms | Veracruz ship and palace |
| [NZD](https://www.rbnz.govt.nz/money-and-cash/banknotes-and-coins/coins-in-circulation/coin-specifications-and-images-by-denomination) | New Zealand dollar | 2 dollars | Elizabeth II | Kōtuku |
| [NOK](https://www.norges-bank.no/en/topics/notes-and-coins/legal-tender-notes-coins/20-krone-coin/) | Norwegian krone | 20 kroner | Harald V | Viking ship prow |
| [TWD](https://www.cbc.gov.tw/en/cp-775-26914-1A4D8-2.html) | New Taiwan dollar | 50 dollars | Sun Yat-sen | Numeral and tactile marks |
| [BRL](https://www.bcb.gov.br/cedulasemoedas/moedasemitidas?modalAberto=moeda_real_RS1_00_2_familia_de_moedas) | Brazilian real | 1 real | Republic | Southern Cross |
| [ZAR](https://www.southafricanreservebank.co.za/content/dam/sarb/what-we-do/banknotes-and-coin/2023/SARB%20Currency%20Booklet.pdf#page=60) | South African rand | 5 rand | National arms | Southern right whale |
| [PLN](https://nbp.pl/wp-content/uploads/2022/11/NBP_5zl_niepodleglosc_2018_EN.pdf) | Polish złoty | 5 złotych | Crowned eagle | Numeral and oak leaves |

## Project files

- `index.html` provides the layout and accessible controls.
- `styles.css` contains the responsive layout, coin construction and lighting.
- `coins.js` holds the currency data and generates inline SVG artwork.
- `app.js` handles randomness, animation, input, audio and statistics.
- `lake.svg` is the illustrated landscape. `icons/` contains the custom app icon in SVG and PNG.
- `sw.js` and `manifest.webmanifest` support offline hosting and installation.
- `fonts/` bundles DM Sans and Noto inscription subsets with the SIL Open Font License in `OFL.txt`.

All external links in this README are optional references. The running application never needs them.
