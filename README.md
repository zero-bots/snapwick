# Snapwick

Website for the ATR flush snapback strategy, a community entry for the open-source [Bytex engine](https://github.com/BYTEX-TRADE/bytex): <https://bytex.zerobots.network>

Previously called Bytex Lab. The web address and the pull request are the same.

- **Replay.** The strategy's trades on real BTCUSDT 4-hour prices.
- **Lab.** Nine sliders, four coins and five periods. Each change re-runs the history in the browser. Compare two versions, share a link, or export `strategy.json`. A 60-second guide points at each part.
- **Trades.** Open any trade and play it bar by bar. Shuffle the order 1,000 times to see how much was luck.
- **Checker.** Drop in a `result.json` from any Bytex run and eight checks look for common backtest problems. The file is not uploaded.
- **Tools.** The rules on current prices, position size, fees, losing streaks, crash days, a map of any `strategy.json`, and a comparison of two runs.
- **Docs.** Every rule, result, method and limit in words on the left, with a live picture, code or recording on the right. Offline search.

Strategy: [pull request 474](https://github.com/BYTEX-TRADE/bytex/pull/474). Run report: [issue 2043](https://github.com/BYTEX-TRADE/bytex/issues/2043).

| File | Purpose |
| --- | --- |
| `index.html`, `tools.html`, `docs.html`, `app.css`, `docs.css`, `app.js` | the site, with no build step and no tracking |
| `lab.js`, `tour.js`, `tools.js`, `search.js`, `docs.js`, `glossary.js` | lab extras, guide, tools page, docs search and pictures, term explanations |
| `engine.js` | small browser copy of the strategy rules |
| `data/*.json` | 4-hour bars from Binance's public archive, and Bytex Engine 1.0.1 results |
| `data/strategy.json` | the submitted strategy document |
| `sw.js`, `manifest.webmanifest` | install to a phone, work offline |

The tools page asks Binance's public price API for current bars. Nothing else leaves the browser.

Run it locally with `python3 -m http.server`, then open <http://localhost:8000>.

The browser lab lands within about 3 points of the engine's total return on each coin. The engine's own result is the reference. Research and education, not investment advice.

contact@zerobots.network
