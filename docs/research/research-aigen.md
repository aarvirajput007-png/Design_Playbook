# AI Image/Video Generation — Design Research Dossier

Researched 2026-10-29 via web search + product knowledge. Pricing in this market churns quarterly; every number below is what sources showed at research time, with conflicts flagged. Items marked **[obs]** are from direct product knowledge (training data through early 2026), not re-verified by a fetched page; items marked **[verified]** trace to a source in §6.

## Product map (image / video / both)

| Product | Medium | Positioning |
|---|---|---|
| Midjourney (web) | Image + video (V1 video via image-to-video) | Artist-grade, community-centric |
| Runway | Video-first + image (Gen-4/4.5, Frames) | Pro filmmaker suite |
| Pika (pika.art) | Video | Playful consumer effects ("Pikaffects") |
| Luma Dream Machine | Both (Photon images, Ray video) | Minimal consumer "boards" chat-like flow |
| Kling (Kuaishou) | Video + image | Feature-dense Chinese-origin power tool |
| Leonardo.ai | Image-first + video (Canva-owned) | Game-asset/power-user workbench |
| Ideogram | Image (text rendering strength) | Designer/typography image gen + Canvas |
| Krea | Both (realtime canvas, enhancer, many models) | Live power tool, model aggregator |
| Freepik AI suite | Both (aggregates Flux, Kling, Veo, etc.) | Stock-site turned AI everything-app |
| Adobe Firefly | Both + Boards (moodboard canvas) | Editorial, commercially-safe, CC-integrated |
| OpenAI Sora / Sora 2 app | Video | Social feed app (TikTok-like) + sora.com |
| Higgsfield | Video (camera-motion presets) | Cinematic-shot vending machine |
| Recraft | Image (raster + true vector/SVG) | Brand/design-asset generator |
| Magnific | Image upscale/enhance only | Single-purpose "magic upscaler" |

---

## 1. Core flows

### 1a. Generate: prompt → settings → queue → results → vary/upscale → export

**Prompt workspace patterns observed:**
- **Midjourney Create page** [verified: docs.midjourney.com]: a persistent "Imagine bar" pinned at the TOP of the page (not bottom) — text field + image icon (opens reference-image picker) + settings sliders icon + submit. Settings open as a dropdown panel anchored to the bar: Image Size (Portrait/Square/Landscape buttons + a ratio slider), Aesthetics (Stylization, Weirdness, Variety sliders), Model (version dropdown + Standard/Raw mode toggle + Speed: Relax/Fast/Turbo). Settings persist across prompts. Ctrl/Cmd+Enter submits while keeping prompt text in the bar. New jobs appear inline at the top of a reverse-chron feed on the same page, rendering progressively (blurry→sharp) with a % counter. [obs: progressive blur-to-sharp percentage render]
- **Luma Dream Machine** [verified: adbrand guide + lumalabs.ai]: chat-like flow inside "Boards." You type a scene; it returns ~4 candidate images; pick one → animate to video. "Brainstorm" and "More like this" chips auto-suggest related ideas. Deliberately minimal: one input, few visible parameters.
- **Runway** [verified: academy.runwayml.com; obs for session layout]: dashboard with left-side category nav (Home/Projects/Shared with me/Assets); generating happens inside a tool "session" — prompt field bottom-left, large preview canvas right, parameters (model, duration, resolution, camera/motion controls) in a left column. Credits cost shown near the Generate button. [obs — session layout not confirmed by a fetched page]
- **Ideogram**: prompt bar at top with "Magic Prompt" toggle (Auto/On/Off) that rewrites short prompts into detailed ones; style presets (Realistic / Anime / 3D / Design/Typography) as chips; aspect ratio and model version in a compact popover. [verified: docs.ideogram.ai + reviews; preset names vary by version]
- **Kling** [obs]: left rail of tools (Image/Video/Lip Sync/Effects), central panel with tabs for Text-to-Video vs Image-to-Video, mode toggle Standard vs Professional, duration 5s/10s toggle, and credit cost displayed on the Generate button itself (e.g. "Generate 20"). Verified separately that cost varies by mode/duration/resolution/audio [verified: segmind/akool guides — a 5s clip ranges ~10 credits (older standard mode) to 40–60 credits (1080p, +audio)].
- **Sora 2 app** [verified: launch coverage]: vertical swipe feed first (TikTok pattern); creation behind a "+" — prompt, optional cameo insert, remix of any feed video. Sora.com desktop keeps storyboard timeline, Re-cut, Loop, Blend, style presets [verified: Dec-2024 launch coverage].

**The 5–8 elements a generate screen must have** (synthesis across all products):
1. Prompt input (single-line expanding; placeholder = example prompt, often "Describe your image…" or a rotating suggestion)
2. Reference/attachment affordance inside the prompt field (image chip(s): style ref vs character ref vs start-frame distinctions — Midjourney splits image refs into "Style"/"Character"/"Image" roles [obs])
3. Model + version picker (dropdown with model thumbnails/badges: "New", "Fast", "Turbo")
4. Aspect-ratio / resolution / duration control (buttons for common ratios + slider or custom; video adds 5s/10s and 720p/1080p steppers)
5. Cost disclosure at point of action (credits on/next to the Generate button — Kling, Freepik, Higgsfield do this; Midjourney hides cost behind Fast-hours instead)
6. Queue/progress state (inline card with % or spinner; queue position in relax modes; Midjourney shows jobs rendering progressively in the feed)
7. Results grid (usually 4-up for images, 1–2 for video) with per-asset hover actions
8. Iteration verbs on each result: Vary (Subtle/Strong), Upscale (Subtle/Creative), Rerun, Use as reference, Download — Midjourney's exact verb set [verified: docs "Modifying Your Creations"]

**Queue/progress states observed:** queued (position/ETA) → generating (% or shimmer placeholder) → done; plus "relax mode" (free/cheap, slower, no credit burn — Midjourney Relax, Freepik Relax Mode, Luma relaxed unlimited on top tier) vs "fast/priority." Failed generations refund credits automatically (Luma states this explicitly [verified: lumalabs.ai pricing]).

**Moderation states:** pre-generation prompt block (Midjourney: blocked prompt message with the offending prompt kept in the bar for editing; appeal path exists but is AI-mediated [weak sources — wording unverified]); post-generation content flag (DALL·E/Sora pattern: "could not be generated due to our content policy" with no specific trigger named [verified: OpenAI community threads]); third-party pattern: "content flagged by a content checker" (Descript) [verified]. Design takeaway: the block message almost never names the trigger word — products that do better offer "rephrase" guidance inline.

### 1b. Edit: inpaint / outpaint / extend / enhance

- **Midjourney Editor** [verified: docs "The Web Editor"]: one surface combining Pan (extend canvas directionally, changes AR), Zoom Out (1.5x/2x/custom), and Vary Region (brush/lasso mask → regenerate masked area from an edited prompt). Opened from a result, it shows the image on a dark canvas, erase/restore brushes with size slider in a left toolbar, the prompt re-editable above, and a Submit that spawns a new 4-grid. Editing from Create/Organize opens a "lighter" editor variant. Docs warn Vary Region "works better on larger areas."
- **Leonardo Canvas** [verified: intercom.help/leonardo-ai]: left vertical toolbar (Select, Draw Mask, Erase, Upload), right sidebar for generation settings (model, Canvas Mode: Inpaint/Outpaint, Inpainting Strength 0–1, images-per-run), prompt bar at the BOTTOM, Generate button adjacent. Outpainting = drag the generation frame past the image edge and generate. Separate "Realtime Canvas": sketch strokes re-render as finished art continuously with a strength slider [verified].
- **Ideogram Canvas** [verified: docs.ideogram.ai]: infinite canvas with Magic Fill (inpaint) and Extend (outpaint) — the designer-facing framing is "a workspace," not a modal editor.
- **Video edit verbs**: Runway: extend clip, lip sync, Act-One style performance transfer [obs]; Sora.com: Re-cut, Remix (replace/remove/re-imagine elements via prompt), Blend (two videos), Loop, Storyboard (arrange shots on a timeline with per-shot prompt cards) [verified: launch coverage]; Pika: Pikaffects (preset transformations — inflate, melt, explode, cake-ify) applied to an uploaded image [verified: pricing tables listing Pikaffects as a billed feature]; Kling: extend-by-5s increments, lip sync, motion brush (paint a region + draw its trajectory) [obs].
- **Enhance/upscale as its own flow** — Magnific [verified: reviews + FAQ]: upload → choose scale factor (2x–16x) → sliders: Creativity (−10..10, hallucinated detail vs fidelity; guidance says 30–50% for photography), HDR, Resemblance; "optimized for" presets (Portraits, Art, Landscapes, Films…); result in a draggable before/after comparison slider. Krea Enhance follows the same shape [obs].

### 1c. Organize: library, collections, search

- **Midjourney Organize page** [obs; folders confirmed existing but search result coverage thin]: masonry archive of all generations, right-side filter panel (date, image/video, rating/liked, model version), bulk-select mode, folders + smart folders, search across your own prompts. Download selected as zip.
- **Runway Assets** [verified: academy.runwayml.com]: assets panel with folder organization, sort, Shift+click batch select/delete; "Projects" vs "Shared with me" split — the only one of these products organized like a traditional DAM because pro teams are the customer.
- **Luma Boards** [verified]: project-scoped boards (a board = a prompt thread + its generations), not a global grid.
- **Firefly Boards** [verified: Adobe FAQ + Wired]: a free collaborative moodboard canvas — generations, uploads and notes arranged spatially, multiplayer cursors; doesn't consume credits.
- **Common pattern**: search-by-your-own-prompt-text is the table-stakes search; filters are model/type/date; collections are flat folders. Nobody fetched showed tag taxonomies — the prompt IS the metadata.

### 1d. Community / explore feeds + remix

- **Midjourney Explore** [verified: docs + updates.midjourney.com]: search bar + feed tabs For You (personalization-profile-driven) / Random / Hot / Top (day/week/month), images↔videos toggle upper right. Click an item → detail panel with creator, full prompt, and settings; actions: copy prompt, use image (pulls image + prompt into your Imagine bar = remix), like, follow creator (follow icon beside display name). Free users can browse; generating requires a plan.
- **Sora 2** [verified: Sept-30-2025 launch coverage]: the feed IS the product — vertical video feed, natural-language-steerable recommender, Remix on every video, Cameos (one-time face/voice capture; owner controls who may use it, sees all videos/drafts containing it, can revoke). Invite-gated at launch (US/CA iOS).
- **Leonardo Community Feed** [obs]: masonry grid with model-name badges; clicking reveals full generation parameters (prompt, negative prompt, seed, guidance scale) with one-click "Remix" that pre-fills the whole parameter set — the most parameter-transparent feed of the set.
- **Ideogram homepage** [obs]: a trending feed of community images directly under the prompt bar; remix pre-fills prompt + style.
- **Design takeaway**: remix = "open this asset's full recipe in my composer." The recipe depth varies (Midjourney: prompt+settings; Leonardo: full param sheet; Sora: the video itself as substrate).

### 1e. Monetization: credits, plans, upgrade moments

Universal shape: **free tier (daily or one-time credits, watermark, public generations, no commercial rights) → 3–4 paid tiers → top-up packs → separate API billing.**

Observed price anchors (all **[verified]** but volatile; conflicts noted):
- Midjourney: $10 Basic / $30 Standard (adds unlimited Relax) / $60 Pro (adds Stealth mode) / $120 Mega; metered in "Fast GPU hours" not credits; no free tier [obs — stable for years, not re-fetched].
- Runway: free 125 one-time credits; Standard ~$12–15/mo 625 credits; Pro ~$28–35; Unlimited ~$76–95 (unlimited in "Explore mode"). Gen-4: 12 credits/sec; Gen-4 Turbo 5 credits/sec → a 10s clip ≈ 50–120 credits. Sources conflict monthly-vs-annual.
- Luma: Free = images only, 720p, watermark, non-commercial; Lite $9.99 (3,200 credits/mo); Plus $29.99 (10,000); Unlimited $94.99 (10k fast + unlimited relaxed). Image ≈ 4 credits (third-party), 10s video ≈ 160–340 credits. 2026 restructure toward "Luma Agents" tiers $30/$90/$300 with 10k/40k/150k credits; failed generations auto-refund.
- Kling: Free daily credits (~66/day) [obs]; Standard ~$7–10 (660 credits); Pro ~$26–37 (3,000); Premier above. 5s clip: ~10 credits (old standard) up to 40 credits (1080p) +20 for native audio. First-month discount pricing is a signature pattern ($6.99 first month → $8.80 renewal).
- Leonardo: free 150 tokens/day (public gens); ~$12 Apprentice (8,500 tokens) / ~$30 Artisan (25,000) / ~$60 Maestro (60,000); tokens increasingly gate third-party models (Veo, Kling) while native models trend "unlimited on paid" [single source — uncertain].
- Pika: free 80 credits/mo, 480p, watermark; Standard $10 (700 credits); Pro $35 (2,300); Fancy $95 (6,000). 5s clip: 12 credits at 480p, 40 at 1080p; Pikaffects 15. One source reports renamed tiers (Starter/Creator) and 900 credits — conflicting.
- Ideogram: free ~10 slow gens/day; Basic $8; Plus $16–20; Pro $48–60 (sources conflict on monthly vs annual).
- Krea: free 100 compute units/day; Basic $9 (5,000); Pro $35 (20,000); Max $70–105 (40k–100k selectable); top-up packs valid 90 days; no rollover.
- Freepik: annual-billed Essential ~$5.75/mo (84k credits/yr) / Premium ~$12 (216k/yr + all models) / Premium+ ~$24.50 (540k/yr + unlimited Relax Mode on some models) / Pro ~$158 (3.6M/yr). A 9s HD video can cost 2,600+ credits — the widest per-action cost spread seen.
- Firefly: Standard $9.99 (2,000 credits) / Pro $19.99 (4,000) / Pro Plus $49.99 (10,000) / Premium $199.99 (50,000 + unlimited video) per Adobe FAQ; standard image gen unlimited on paid plans, credits gate video/audio/partner models; Boards free. Third-party figures conflict.
- Higgsfield: sources conflict badly — either Basic $9/Pro $29/Ultimate $49/Creator $249 (150/600/1,200/6,000 credits) or Starter $15/Plus $39/Ultra $99 (200/1,000/3,000). Treat as "roughly $9–249, credit pools 150–6,000."
- Recraft: free ~50 credits/day; Pro ~$20–25/mo ~1,000 credits; Basic/Advanced/Pro ladder; vector export and commercial terms gated by tier.
- Magnific: no (or token 24h) free trial — Pro $39 / Premium $99 / Business $299; the "pay before you try" outlier.
- Sora: bundled with ChatGPT — Plus $20 (limited priority videos, 720p/shorter), Pro $200 (500 priority videos, 1080p, 20s, watermark-free) [launch-era; current state unverified].

**Upgrade moments observed** [obs, consistent across products]: (1) credit meter hits zero mid-session → modal with plan grid; (2) clicking a gated model/resolution/duration shows a lock badge + inline upsell ("Upgrade to generate at 1080p"); (3) watermark-free download is paywalled at the download click; (4) relax-queue frustration ("skip the queue"); (5) commercial-use license at export. Kling/Freepik additionally run first-month discount and annual-%-off badges directly in the plan picker.

---

## 2. AI-gen-specific components generic libraries lack

1. **Prompt composer** — multiline auto-growing field with: reference-image chips docked inside the field (thumbnail + role badge "Style"/"Character"/"Start frame" + weight control + remove ×), a magic-rewrite toggle (Ideogram Magic Prompt, Freepik "Improve prompt"), token/length hint, and submit that shows credit cost. Midjourney pattern: chips above the text; Luma pattern: "+" attach menu with Image/Style options.
2. **Model/version selector** — not a plain dropdown: rows carry model name, one-line descriptor ("Best for realism"), speed/cost badge, "New" pill, sometimes a thumbnail strip of sample output (Krea, Freepik do thumbnails [obs]). Aggregators (Krea/Freepik/Leonardo) group by vendor.
3. **Aspect-ratio picker** — preset buttons (1:1, 3:4, 4:3, 16:9, 9:16) + a continuous slider with a live-morphing rectangle preview (Midjourney's slider is the reference implementation [verified]).
4. **Style preset gallery** — horizontally scrolling cards with image swatch + label (Ideogram: Realistic/Anime/3D/Design; Sora style presets; Higgsfield's 70+ camera-move presets with looping video thumbnails [verified count ~70 via review]). Selecting injects into the recipe, shown as a removable chip.
5. **Generation progress card** — placeholder occupying the future asset's exact aspect ratio; shimmer or progressive-blur preview; % counter; queue position/ETA in relax mode; cancel action; state set: queued → generating → done / failed (with auto-refund note) / flagged.
6. **Result grid with hover actions** — 4-up image grid (2×2) or video rows; hover reveals icon row: Vary (Subtle/Strong), Upscale (Subtle/Creative), Rerun, Use/Remix, Like, Download, More. Selection model supports bulk ops.
7. **Seed & parameters disclosure** — collapsible "recipe" panel on every asset: prompt, negative prompt, seed, model+version, guidance/stylize values, resolution, date; per-field copy buttons; "reuse all" action (Leonardo's is the fullest [obs]).
8. **Credit meter + cost-per-action** — persistent balance in the nav (number + coin/bolt icon), per-action cost on buttons ("Generate · 20"), low-balance warning threshold, and a hover breakdown (base × duration × resolution multipliers). Freepik/Kling are the pattern leaders here.
9. **Prompt history** — recallable list of past prompts (Midjourney: Ctrl+Enter keeps text; most tools expose history via the library instead — a real gap generic kits can fill).
10. **Comparison slider** — draggable divider over before/after for upscalers/enhancers (Magnific signature [verified]); also used post-edit.
11. **Video timeline scrubber w/ keyframes** — Sora.com Storyboard: shot cards placed along a timeline, each card holding its own prompt [verified]; Runway: start/end-frame slots + extend handle appended to the clip [obs]; Kling motion-brush trajectories [obs].
12. **Moderation/safety states** — blocked-prompt inline error (keeps prompt editable), flagged-result tombstone card, appeal link; plus watermark badge and "AI-generated" content-credentials tag (Firefly/Sora attach C2PA-style credentials [obs]).
13. **Cameo/likeness manager** (video-social only) — capture flow + permission matrix (only me / approved / everyone) + registry of videos using your likeness incl. drafts + revoke [verified: Sora 2 coverage].

---

## 3. Visual tastes (4 named directions)

**T1 — Pro-dark studio** (Midjourney web, Runway, Higgsfield, Magnific)
Near-black charcoal surfaces, hairline borders, desaturated grays, one restrained accent; the ARTWORK is the only color. Palette: bg `#0E0E10`–`#18181B`, panel `#1F1F23`, border `#2E2E33`, text `#E4E4E7`/`#8E8E93`, accent (Runway-ish) `#6C5CE7` or neutral white CTAs; Midjourney leans pure monochrome with coral-red accent `#FF5C5C` on destructive/brand moments [obs — hexes approximate from memory, not sampled]. Type: neutral grotesk (Inter/Söhne-like), small sizes, tight leading; icon-heavy toolbars. Pick when: the audience is professionals doing long sessions; content must dominate chrome.

**T2 — Playful-gradient consumer** (Pika, Luma Dream Machine, Sora 2 app)
Dark base but with iridescent/aurora gradients, glassy blur panels, rounded-full buttons, big friendly type. Palette: bg `#0A0A0F`, gradient accents `#7C3AED → #EC4899 → #F59E0B` (Pika-ish warm-pink) or Luma's cooler `#38BDF8 → #818CF8`; white text, 16–24px radii [obs — approximate]. Type: geometric sans with personality (e.g. general-sans/clash-display vibes), sentence-case marketing voice in-product. Pick when: consumer/social product, delight over density, mobile-first.

**T3 — Editorial-light** (Adobe Firefly, Recraft, Ideogram)
Light or paper-white workspace, generous whitespace, crisp cards, color supplied by content and tasteful brand accent. Palette: bg `#FFFFFF`/`#FAFAF8`, surface `#F4F4F5`, text `#1A1A1A`, Firefly gradient accent (magenta→orange `#D73FA6 → #F2994A` approximate), Recraft is near-monochrome black-on-white with `#000000` CTAs [obs]. Type: refined sans with editorial headlines (Adobe Clean; Recraft uses a sharp grotesk), real typographic hierarchy. Pick when: design-tool credibility, brand/marketing users, trust and commercial-safety messaging matter.

**T4 — Dense power-tool** (Leonardo, Krea, Kling, Freepik)
Dark UI but packed: multi-column control sidebars, labeled sliders with numeric steppers, badges everywhere (model, cost, NEW), tabbed tool rails. Palette: Leonardo purple-on-dark `#09090B` bg + `#7C3AED`/`#A78BFA` accent; Krea more neutral `#111` + white; Freepik blue `#1273EB` on near-white OR dark depending on surface [obs — approximate]. Type: compact UI sans at 12–13px label sizes, ALL-CAPS section labels. Pick when: feature breadth is the selling point; users compare parameters and juggle many models.

*(A fifth micro-taste worth noting: **single-purpose landing-tool** — Magnific's one-screen upload→sliders→result flow with marketing-grade typography bleeding into the app. Useful when the kit needs a "focused utility" screen.)*

---

## 4. Illustration subjects such products need

1. Empty gallery / first-run library ("Nothing here yet — your creations will live here")
2. Empty collection/folder just created
3. Generation failed (model error) + credits-refunded reassurance
4. Moderation block — prompt violates guidelines (non-judgmental tone, rephrase hint)
5. Flagged result removed post-generation (tombstone card)
6. Out of credits / meter at zero (upsell adjacent)
7. Plan-gated feature (locked model / 1080p / stealth mode)
8. Onboarding: "how to prompt" (anatomy of a good prompt, example chips)
9. Onboarding: pick your styles / interests (taste calibration grid)
10. Processing/rendering wait state (long video queue; relax-mode "grab a coffee" state with queue position)
11. No search results in library ("No matches for 'neon forest'")
12. Connection lost mid-generation / resume state
13. (Video-social) No followers yet / empty feed; cameo permission explainer

---

## 5. Copy & data realism

**Believable prompt examples** (match observed community style — comma-chained, camera + light + style tails):
- "editorial portrait of a ceramicist in her sunlit studio, 85mm, shallow depth of field, Kodak Portra 400, soft window light --ar 3:4"
- "isometric cutaway of a tiny ramen shop at night, warm lantern glow, ultra-detailed, octane render"
- "FPV drone shot racing through a slot canyon at golden hour, motion blur, cinematic, 24fps"
- "logo for a specialty coffee brand called 'Ember', minimal line mark, warm terracotta on cream, vector"
- "a jellyfish made of blown glass floating in a dark void, caustic light, macro photography"
- Video-extend style: "the camera slowly pulls back to reveal the whole workshop, dust motes in the light"

**Plausible fictional model names** (pattern: Name + major.minor + speed tier): "Aurora 2.1", "Aurora 2.1 Turbo", "Relay-4 Fast", "Ember 1.5 (Legacy)", "Vega HD", "Photon-style 'Flash' image model", "Ray-style 'Cine' video model". Badge vocabulary: New · Fast · HD · Legacy · Partner model.

**Credit numbers that ring true**: balance 2,350 of 3,000; image = 1–8 credits; upscale = 4–20; 5s video 720p = 20–40; 10s 1080p = 100–340; enhance 4x = 15. Monthly pools: 150/day free, 700, 3,000, 8,500, 10,000, 25,000.

**Generation times**: image 10–40s (fast) / 2–10 min (relax); 5–10s video 1–6 min fast, 10–30+ min queued; upscale 30–90s. Queue copy: "Position 14 in queue · ~8 min".

**Resolutions/durations**: images 1024×1024 base, upscale to 2048/4096 (4K); video 720p/1080p at 24fps, 5s/8s/10s steps, extend +5s to ~20s max (Sora Pro 20s was the launch-era ceiling [verified]).

**Plan tiers & prices seen in market** (for realistic fictional tiers): Free (daily drip, watermark, public) / ~$8–12 Starter / ~$28–35 Pro / ~$60–95 Unlimited-ish / $200+ Studio. Annual ≈ 17–20% off. Top-up packs 1,000+ credits, expire 90 days–1 year. License line: "Commercial use included" from the first paid tier (except Luma where it starts at Plus).

---

## 6. Sources studied

Official/primary:
- https://docs.midjourney.com/docs/create-page (via search excerpts; direct fetch 403)
- https://docs.midjourney.com/docs/the-web-editor · /docs/explore-page · "Modifying Your Creations" (hc articles)
- https://updates.midjourney.com/personalized-feeds-and-midjourney-tv/
- https://lumalabs.ai/dream-machine/pricing (fetched — now shows Plus/Pro/Ultra agent-era tiers) · lumalabs.ai/learning-hub/dream-machine-support-pricing-information
- https://academy.runwayml.com/getting-started/dashboard-overview
- https://intercom.help/leonardo-ai/en/articles/8947028-edit-images-with-the-canvas-editor · 8658301-livecanvas
- https://docs.ideogram.ai/using-ideogram/prompting-guide/7-creative-tools-in-ideogram
- https://www.adobe.com/cc-shared/fragments/products/firefly/plans/faq · adobe.com/products/firefly/plans.html
- https://www.freepik.com/pricing · freepik.com/ai/docs/ai-credits-and-limits
- OpenAI Sora launch coverage: nbcnews.com/tech/tech-news/openai-announces-sora-2-ai-video-audio-app-rcna234753 · gizmodo.com/openai-officially-launches-video-generator-sora-2-now-with-social-feed-2000665823 · tvtechnology.com/news/openai-officially-launches-sora-genai-video-tool · searchenginejournal.com/openai-launches-sora-ios-app-alongside-sora-2-video-model/557302/

Secondary (pricing aggregators / reviews — used with conflicts flagged):
- eesel.ai blogs (Leonardo, Pika, Recraft, Freepik, Luma pricing) · photonpay.com articles (Runway, Kling, Luma, Leonardo) · magichour.ai (Runway, Pika) · blog.segmind.com (Kling, Higgsfield) · akool.com Kling 2.5 cost guide · pricepertoken.com/leonardo-ai-pricing · imagine.art/blogs/pika-labs-pricing · scopeful.org/tools/pika · hooked.so/compare/pika-pricing · oakgen.ai krea compute units · dupple.com/reviews/krea-ai · intercom.help/insideverdict Higgsfield pricing · lumalabs.ai/news/higgsfield-review · godofprompt.ai/tools/higgsfield · toolsforhumans.ai (Ideogram, Recraft) · flowith.io Recraft pricing · buildfastwithai.com/ai-tools/magnific · fritz.ai/magnific-ai-review · dataconomy.com Magnific explainer · saasui.design pattern pages (Midjourney search/landing, Runway dashboard) · tomsguide.com Freepik unlimited piece · digitalcameraworld.com Firefly plans · wired.com "what is adobe firefly" (via scour.ing) · community.openai.com content-policy threads · help.descript.com moderation error article · mindstudio.ai/blog/ideogram · aiarty.com Midjourney aspect-ratio guide · futurepedia.io prompt-settings-bar lessons · catalog.bensbites.com Midjourney parameters tutorial · xencreate.com/blog/vary-region · timboucher.ca Midjourney moderation account (anecdotal)

**Known gaps / uncertainty:** Midjourney Organize-page folder specifics, Runway's current session-workspace layout, exact moderation strings for Midjourney/Sora, Higgsfield's true tier names, and all hex values (approximated from product memory, not color-picked) should be re-verified in-product before pixel work. Pricing was consistent in shape but conflicted in exact numbers across sources throughout.

