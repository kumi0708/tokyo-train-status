# Tokyo Train Status

[Open the web app](https://kumi0708.github.io/tokyo-train-status/) · [日本語](README.md)

A mobile-friendly status board for six Toei services: Asakusa, Mita, Shinjuku, Oedo, Tokyo Sakura Tram and Nippori–Toneri Liner. JR East and Tokyo Metro link to their official pages; they are not fetched by the board.

![Desktop screenshot with all six Toei services](art/desktop.webp)

Official notices are sorted first. Filter notices or star a line to save it locally. The visible page refreshes about once per minute and shows both the feed timestamp and the last retrieval time in JST. Missing and expired records are never marked as clear.

![Official notice, no delay at or above the reporting threshold, or unavailable/expired](art/legend.en.svg)

![Read the official feed, check its validity and render per-line status](art/feed.en.svg)

<img src="art/mobile.webp" width="320" alt="Mobile status board with one card per line">

## Data and limitations

[Toei train status via ODPT](https://ckan.odpt.org/dataset/r_train_status-toei), provided by the Bureau of Transportation, Tokyo Metropolitan Government and the Association for Open Data of Public Transportation, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Original notices are reorganized by line. The [official reporting threshold](https://www.kotsu.metro.tokyo.jp/subway/schedule/) is generally 15 minutes; shorter delays and per-train delay times are not shown. This is an unofficial viewer.

The page fetches directly from the public API. No API key, signup or location permission. Favorites stay in the browser. If the feed omits the expiry timestamp, the board uses five minutes from issuance.

Run `python3 -m http.server 8000 --directory docs` and open <http://localhost:8000>. Tests: `node --test`. GitHub Pages serves `main:/docs`.
