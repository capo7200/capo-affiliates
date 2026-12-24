# CapoAffiliates

A static, dependency-free directory of 102 verified high-commission SaaS affiliate programs —
commission rate, cookie window, tracking network, and payout terms read from each vendor's own
affiliate terms.

Live site: https://capo7200.github.io/capo-affiliates/

## Structure

```
index.html          the page
assets/styles.css   design system
assets/app.js       search, filters, sort, modal
assets/config.js    contact email, featured price, payment link
assets/fonts/       self-hosted Inter (works offline)
data/programs.json  source of truth for the listings
data/programs.js    generated from the JSON — the page loads this
```

## Editing the listings

1. Edit `data/programs.json`.
2. Regenerate `data/programs.js` from it (`python3 build.py`; the page ships a `<script>` copy so it also works
   from `file://`, where `fetch('data/programs.json')` is blocked).
3. Commit and push to `main`; GitHub Pages rebuilds the site automatically.

Terms change without notice — confirm each figure on the vendor's official affiliate page
before applying to a program.
