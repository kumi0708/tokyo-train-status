# Tokyo Train Status

[Open the web app](https://kumi0708.github.io/tokyo-train-status/) · [日本語](README.md)

A mobile-friendly status board for six Toei services: Asakusa, Mita, Shinjuku, Oedo, Tokyo Sakura Tram and Nippori–Toneri Liner. Five Toei lines (excluding Nippori–Toneri Liner) also show individual trains with reported delays, sorted by delay in minutes and seconds. Fifteen official operator pages are linked, including JR East, Tokyo Metro and private railways; their statuses are not fetched.

![Desktop screenshot with all six Toei services](art/desktop-delay.webp)

Official notices are sorted first. Filter notices or star a line to save it locally. The visible page refreshes about once per minute and shows both the feed timestamp and the last retrieval time in JST. Missing and expired records are never marked as clear.

![Official notice, no delay at or above the reporting threshold, or unavailable/expired](art/legend.en.svg)

![Read the official feed, check its validity and render per-line status](art/feed.en.svg)

![Line notices and individual train delays](art/two-feeds.en.svg)

<img src="art/mobile-delay.webp" width="320" alt="Mobile status board with one card per line">

## Data and limitations

[Toei train status via ODPT](https://ckan.odpt.org/dataset/r_train_status-toei), provided by the Bureau of Transportation, Tokyo Metropolitan Government and the Association for Open Data of Public Transportation, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Original notices are reorganized by line. The [official reporting threshold](https://www.kotsu.metro.tokyo.jp/subway/schedule/) is generally 15 minutes; shorter delays are not necessarily visible in those notices. Individual delays come from the separate [Toei train-location feed](https://ckan.odpt.org/dataset/r_train_location-toei) and only cover trains with an explicitly reported `odpt:delay` value. Other operators’ catalog data may require ODPT registration or be limited to Challenge 2026; the app does not fetch these restricted feeds. This is an unofficial viewer.

The page fetches directly from the public API. No API key, signup or location permission. Favorites stay in the browser. If the feed omits the expiry timestamp, the board uses five minutes from issuance.

Run `python3 -m http.server 8000 --directory docs` and open <http://localhost:8000>. Tests: `node --test`. GitHub Pages serves `main:/docs`.
