# Bytex Lab

Website for the ATR flush snapback strategy, a community entry for the open-source [Bytex engine](https://github.com/BYTEX-TRADE/bytex): <https://bytex.zerobots.network>

- **Replay.** The strategy's trades on real BTCUSDT 4-hour prices.
- **Lab.** Seven sliders and four coins. Each change re-runs almost seven years of history in the browser.
- **Checker.** Drop in a `result.json` from any Bytex run and eight checks look for common backtest problems. The file is not uploaded.
- **Docs.** Rules, results, method, reproduction steps and limits.

Strategy: [pull request 474](https://github.com/BYTEX-TRADE/bytex/pull/474). Run report: [issue 2043](https://github.com/BYTEX-TRADE/bytex/issues/2043).

| File | Purpose |
| --- | --- |
| `index.html`, `docs.html`, `app.css`, `app.js` | the site, with no build step and no tracking |
| `engine.js` | small browser copy of the strategy rules |
| `data/*.json` | 4-hour bars from Binance's public archive, and Bytex Engine 1.0.1 results |
| `sw.js`, `manifest.webmanifest` | install to a phone, work offline |

Run it locally with `python3 -m http.server`, then open <http://localhost:8000>.

The browser lab lands within about 3 points of the engine's total return on each coin. The engine's own result is the reference. Research and education, not investment advice.

contact@zerobots.network
