# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/MrYos99/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/MrYos99/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Deal Hunter — a Black Friday and Cyber Monday deal finder with 31 real deals, each checked against its store on 27 Nov 2026. Every deal shows the product, store, sale price, usual price, discount, store link and check time, plus an honest verdict badge computed from the discount alone. Search and filters by category, store and discount work; sorting puts the best deals first; a deal page compares the same product across stores.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
python3 -m http.server 8080 --directory out/app
```

Then open http://localhost:8080 in a browser. The site is static files only — no build step, no network requests.

---

<sub>Entered on [make.fun](https://make.fun/?ref=phantasm&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
