# "Seen in" references

Each variation's dialog shows how real products handle the pattern: a screenshot, the brand and a
link. References come from two places:

- **Verified automatically.** `candidates.ts` lists candidate pages (Apple HIG, Material 3, Shopify
  Polaris, public Stripe and Linear pages). `capture.ts` loads each one in a real browser and keeps
  it only if it loads, isn't a not-found page, and its heading names the pattern. Then it
  screenshots the live page into `public/refs/`. Rejections land in `rejected.txt`.
- **Added by hand** from the dialog ("Add reference": link plus a pasted screenshot) for screens
  behind a login. These are marked "Your capture" and are never touched by re-verification.

Re-verify (links rot; run it before a release):

```
PLAYWRIGHT_DIR=<folder with node_modules/playwright> npx tsx scripts/refs/capture.ts [componentId…]
```
