# Santa Luz — Session Handoff

Last updated **2026-12-01** (second refresh: serif font test). Sections 0–A below cover the work since 2026-11-10 (mostly iPhone polish, the brown theme, the landing videos and the Services desktop cards). **Everything from "Older handoff" down is the 2026-11-10 handoff; where it disagrees with this top part, this top part wins** (it still says black `#161616` and 32px phone margins, both outdated).

**Stack:** React + Vite + Tailwind **v4** + React Router + `motion`. No git repo. Figma file `ndLa7akaqHmCBBmkVqGHT1`. Pages: Home, Films, Services, About, Contact + `Header`, `Footer`, `NewsletterSignup`, `MobileMenu`, `MenuToggle`, `LogoTablet`, `HeroCaptions`, `AnimatedCornerIcon`, `VideoThumbnail`.

---

## 0. How to run and test (read first)

- **Dev server:** `mcp__Claude_Browser__preview_start` with name `dev-tunnel-open` (npm script `dev:tunnel:open` = `TUNNEL_NOAUTH=1 TUNNEL=1 vite`, port 5173, no password). Never run servers with raw Bash. It stops between turns; restart it. Reset the emulated viewport with `resize_window` preset `desktop` when done.
- **Tunnel for the user's iPhone/iPad:** `tools/cloudflared tunnel --no-autoupdate --url http://localhost:5173` (run with `nohup … > /private/tmp/claude-501/cfN.log &`, read the `https://*.trycloudflare.com` URL from the log, `curl` it to verify). The URL is **random and changes every restart**; it expires after a few hours. A stable address would need Tailscale / a Cloudflare named tunnel (needs a domain on Cloudflare) / ngrok free static domain — explained to the user, not set up (they would create the account). The user tests on iPhone 402×874, iPad 820×1180, and a desktop Arc window (~1420 px wide).
- **Known dev-server bug:** after edits the server sometimes serves `index.html` with `src="/src/main.jsx?t=<timestamp>"` (check: `curl -s localhost:5173/ | grep -o 'main.jsx[^"]*'`). Then reloads show a **blank page** (root has 0 children, "plugin-react can't detect preamble"), also on the user's phone. Fix: `preview_stop` + `preview_start` (the tunnel keeps working because it points at port 5173). Do this whenever the entry has `?t=` or a page loads empty. Cause unknown (started after my manual `import('/src/main.jsx?t=…')` and keeps recurring).
- **Browser-pane quirks:** CSS transitions/animations do NOT advance (hidden pane): measure with `transition:none` or check `aria-hidden`/state attributes; `resize_window` then `navigate` (often twice; the first load after a resize can be stale or empty). Don't put `resize_window` in the same parallel batch as a measurement. `scrollTo` + dispatching `scroll`/`resize` events helps IntersectionObserver-driven code. Measure ink positions with canvas `measureText` (ascent/cap) as in the older font-metrics note.
- **Backups:** every change is backed up in `backups/` (named `<File>.before-<change>.jsx`); `backups/README.md` lists them. Whole pre-theme source: `backups/before-brown-theme-src/` + `backups/index.before-brown-theme.html`. Handoff before this update: `backups/HANDOFF.before-2026-12-01.md`.
- **Working style the user expects:** percent-based nudges ("5% más", "un poco" = I assume 10% and say so), frequent "undo" (restore from the matching backup; don't re-argue), measure and report numbers, say what was assumed. When a request is ambiguous ask once; when the user gives a reference site (Gehl/Woon) measure it and convert to our fonts. Reply in Spanish.
- **Tailwind v4 additions:** `xl:` (=1280px) wins over `lg:`; arbitrary `min-[1280px]:` did NOT (ordering). The utilities layer loses to unlayered CSS (that's why the serif stroke rule is in `@layer base`). A `max-[430px]:` variant is exclusive (`< 430`). Use `calc()` with `_`.

---

## A. State of the site (2026-12-01)

### A1. Theme (inverted on 2026-11-30)
Backgrounds **cream `#fffef3`**, all text/logos/icons/lines **brown `#4b2323`** (replaced both the old black bg and the cream ink; the project's black `#161616` is gone from `src/`). Orange `#f75737`, lime `#c3e264` blocks unchanged; text on them is brown. **Stays cream/white:** everything over the landing video (logo, hamburger, desktop nav, "LET'S TALK" via `.on-video` class + `filter: brightness(0) invert(1)` on `.hdr-img`; `--toggle-color` for the hamburger), `HeroCaptions` text, corner animation frames (SVGs left cream), the video play button. 26 SVGs recolored to `#4B2323` (contact field art, footer icons/isologo/underlines, newsletter art, card/hands/dancer icons, logo-vector-0..4, logo-tablet(+dark), nav-underline, button-contact-cream, send-button-hover). `index.html` theme-color `#fffef3`; `html` bg `#fffef3`; header tone logic reduced to orange-only (`data-header-tone="orange"` darkens the CTA outline to brown). Video lightbox bg `#4b2323/95`. Memory note: `project_santa_luz_brown_theme.md`.

### A2. Fonts
Space Grotesk (sans, Google Fonts, 300–700) + Gambarino (serif, Fontshare, single weight) loaded in `index.html`. Instrument Serif/Inter are still loaded but unused. **iPhone only (<430px):** every `.font-gambarino` gets `-webkit-text-stroke: 0.025em currentColor` (rule inside `@layer base` in `index.css`; an element can override with `[-webkit-text-stroke:0]`). A global ALL-CAPS test for sans text was built and **reverted** (backups `index.with-uppercase.css`, `*.before-uppercase.*`). `public/font-test.html` is a leftover (**delete when convenient**).

**SERIF FONT: user chose CAUDEX (2026-12-02) — set in `--font-gambarino`; cards/spacings still to re-fit (see list). Original test notes:** the user supplied `Caudex Rosarivo.zip` to try as the site serif. Files are in `public/fonts/` (Caudex Regular/Italic/Bold/BoldItalic, Rosarivo Regular/Italic + OFL licenses) with `@font-face` rules at the top of `src/index.css`. The whole site switches via **one variable**: `--font-gambarino` in `index.css` (class name `.font-gambarino` kept). Currently set to **`"Rosarivo", "Gambarino", serif`** (last one compared; Caudex was set before). Original file: `backups/index.before-caudex.css` (restores Gambarino).
- Measured at 1420px on Services (side space right of the card title; intended 40px, same as left): Gambarino 40/40; **Caudex 27 (Originals) / 29 (Commissioned)**; **Rosarivo 21 / 13**. Card widths (391/476) would need ≈ +13/+11px for Caudex, ≈ +19/+27px for Rosarivo.
- Layouts calibrated to Gambarino metrics that need re-checking after the choice: Services cards, Contact h1 compensation (`0.3457em`/`0.3143em` in calc margins), footer title spacings, HeroCaptions title size/width, phone label/lead spacing (27px lead), and whether the iPhone 0.025em stroke still suits.
- I recommended **Caudex** (closest in proportion). Next: fix the choice in `--font-gambarino`, widen the cards, re-measure phone/desktop; if neither is wanted, restore the backup. Afterwards optionally remove the unused Fontshare Gambarino link and unused font files.

### A3. Landing (Home)

**LANDING CAPTIONS ON DESKTOP (2026-12-02):** the horizontal `hero-loop.mp4` is now the TEXT-FREE cut ("Loop Mid Weight.mp4" from Downloads, encoded H.264 12 Mbps, 73 MB) and `HeroCaptions` draws the titles for both orientations (`portrait` prop; horizontal sizes: title 43.4 / place 30.9 video-px, left 65.3, bottom 64.5, place margin-top −0.152em; unit `max(100vw/1920, var(--hh)/1080)` so it follows object-cover on any laptop). Same caption times as the vertical cut. Backups: `backups/video/hero-loop.12mbps-with-baked-text.mp4`, `hero-poster.with-baked-text.jpg`, `backups/HeroCaptions.before-landscape.jsx`, `backups/Home.before-landscape-captions.jsx`. Caution: the Mac's disk was ~100% full (127 MB free) during this work; cloudflared quick tunnels also hit HTTP 429 after many restarts.
- `public/video/hero-loop.mp4` (horizontal, 1920×1080, H.264 5 Mbps ≈ 30 MB; was 171 MB) + `hero-poster.jpg`. **Vertical:** `hero-loop-vertical.mp4` (1080×1920, 5 Mbps ≈ 31 MB) from the user's text-free "Vertical Website Loop Max Weight.mp4", + `hero-poster-vertical.jpg`. Old files are in `backups/video/` (`*.before-compress`, `*.with-baked-text`). `Home.jsx` picks vertical when `(orientation: portrait)` (`usePortrait`), video element kept in state (`videoEl`) for captions; `--hh` = landing height (`100vh−40px` ≤430, `100svh` above).
- `HeroCaptions.jsx` (portrait only): HTML titles synced to playback (`requestVideoFrameCallback` + `timeupdate/seeked/playing` fallback): José and His Bees / Temecula, California 0–15.33 s; The BlueBelles / Southern Appalachia 15.33–22.15; Comitiva / Pantanal, Brazil 22.15–33.12; Playful Again / Chattanooga, Tennessee 39.72–44.35 (found by diffing the old burned-in video vs the clean one). Calibrated to the burned-in look: title Gambarino + 0.03em stroke, place Space Grotesk 500; size `calc(K * max(100vw/1080, var(--hh)/1920))` with K = **48.2** (title) / **30.2** (place) after the user's "5% más" chain; white; left 24px, bottom 20px aligned with the corner icon.
- **Phone landing:** hero container shorter by 40px so `html` shows below it (cream now); `AnimatedCornerIcon` group scale **0.7225** on <430 (`max-[430px]:scale-[0.7225]`), offsets `right calc(21px−3.54vw)`, `bottom calc(11.1px−1.25vh)` so the running figure stays 11.5px/19.5px from the corner; STL/isologo frames are further `scale-90`.
- Memory notes: hero image must always fill the viewport (no letterboxing).

### A4. Header / menu (all pages)
- **Phone (<430px):** logo **90.8×73.1px** at **24px left / 24px top** (`LogoTablet.jsx`, anchored top-left); hamburger **24px** from the right; bars drawn **0.9025 thick** (`scaleY` as static `style`) and, closed, **29.25px wide** = X width × 1.1 (`MenuToggle.jsx`, constants `PHONE_*`, shifted right so the right edge stays on the margin; `initial={false}`); same 24px in `MobileMenu` (cream overlay, brown links, 15%-text, underline art, links centered with the iPad rule). Header is `absolute` below `lg` (transparent), `lg:fixed` bar above.
- iPad (431–1023): logo `clamp(106.2px,14.24vw,118px)` wide with vw margins, hamburger 37.5×19.85 + 44×44 touch box, menu auto-closes when rotating to ≥1024. Desktop unchanged (16px sides).
- `NavMenu.jsx`: all three desktop underlines now **70px wide** (`max-w-none`; before, FILMS/ABOUT were clamped to the link width).

### A5. Footer (shared, **phone ≤430px values**)
Ordered: newsletter heading → email bar (aspect 402/63, text scrolls inside the bar while typing — mirrored with `translateX(-scrollLeft)`, right padding 14cqw) → divider line → icons (47.5px, 22px apart) → isologo → title "Shaping Stories From the Ground Up" (28px, `min(28px,(100vw−64)/11.2275)`) → copyright (11.97px). Gaps (ink to ink): heading→bar 27px, bar→divider 42.5px, divider→icons 41.65px, icons→isologo 84.53px, isologo→title 34px, title→copyright 80.11px; bottom padding 17.24px; side padding 28px. Newsletter messages (required/format/thanks) appear **below** the bar on phone, above on larger screens. Gap above footer on Services phone 129.28px.

### A6. Films
- Saudade Sem Nome **removed** (entry gone; video/poster moved to `backups/video/saudade-*`; restore from `backups/Films.with-saudade.jsx`). Order: José (thumb right), The Bluebelles (left), Comitiva (right), Playful Again (**left**, zigzag kept). Phone values from earlier (font sizes −5%, credit bar 41.9px tall, thumbnails 15–25% closer to credits, content up 15%, project spacing −5%) are in `Films.jsx` classes `max-[430px]:`; footer gap: spacer `max-[430px]:h-[2.62px]`; phone side padding 28px (Contact 24, Services/About 32 — **inconsistent, see open items**).

### A7. Contact (`Contact.jsx`)
- **Name** field is now as wide as Email (550/450px), uses Email's art, placeholder "Full Name (required)", **really required** (`nameInvalid`, both errors can show at once). Organization placeholder has no "(optional)".
- **Error pill** ("This field is required." / "Please enter a valid email."): desktop & tablet above the box, **phone below**; width 2/3 of the box on phone only (letter-spacing 1.4px, `px-3`), height/text −10% everywhere (13.5px). Gap between boxes **opens** to the old size only for the box that shows an error (mt for desktop/tablet, mb for phone; 0.2s margin transition).
- **Phone metrics copied from Woon's reservation form:** page side margin 24px, boxes 49.61px tall (message 107.58), text 16px, gap between boxes 29.6px (37px when an error is open), SEND button **104×52.8px**, text 14.4px, left-aligned with the boxes (`ml-0`), 32.4px under Message. Desktop/tablet gaps now 40px (desktop) / 32px (tablet) between boxes (opens to 50/40 on error).

### A8. Services (`Services.jsx`)
**Phone (≤430px)** — built to match Gehl's mobile spacing (ink-to-ink): top label "What We Do" (15px Space Grotesk 500, no stroke) → two cards (gap 32px; text 16.15px weight 380 = Films size) → dancer icon (102.23px, left, art flush at 24/32px margin) → label "How We Work" (47px under the icon) → **Gambarino 27px / 1.15 lead paragraph** (34.5px under the label) → **photo** `cinematographer-bts.jpg` 4:3 (77.5px under the lead) → thin divider line (cream→ brown/25, 60px below the photo) → hands icon (127.5px) 39px above the statement (**41px/1.1, −0.02em, weight 450**, 7 lines) → CONTACT button (132×52, 14.4px) 26px under it → footer gap 129.28px. Section margins 32px; hands/dancer sizes reduced 15%/5%.
**Desktop (≥1024):** cards section margin **115px (1024–1279), 250px from `xl` (1280)**; the rest of the site's desktop content stays 75px at 1440. Cards are only as wide as their content: **Originals 391px, Commissioned 476px, both 211px tall**, 40px side space; the logo+title row is drawn 15% smaller (`lg:scale-[0.85]` around the logo's top); description 18px/1.3 (Films size); Commissioned text is 3 hard-broken lines like Originals; vertical gap between cards **48px**. Content inside a card keeps a fixed 571px "design box" (`container-type` moved to the inner box) centered in the narrower card. Arrows: **0.64× Figma size, each centered in its cell of a 2×2 grid** (first = column of Commissioned × row of Originals, second = column of Originals × row of Commissioned) via `placeArrowsInGrid` (≥1024; below 1024 the old Figma keyframe layout `arrowLayout`). The user's last marked circle for arrow 1 is ~30px lower-left of the grid center (unresolved, user hasn't replied).

### A9. Memory files (outside the repo)
`/Users/danielguerra/.claude/projects/-Users-danielguerra-Documents-Santa-Luz---Claude-Code/memory/`: `project_santa_luz_brown_theme.md` (new) plus the older hero/figure-position/handoff notes.

---

## B. Open items / ideas

1. **Unify side margins on iPhone** (now 24px header/Contact, 28px Films + footer, 32px Services/About). I recommended 24px everywhere; user hasn't decided.
2. Services arrows: user may want arrow 1 exactly on their circle; stroke is thin at 0.64× (offered thicker stroke).
3. Services between 431–1023 (iPad) and the tablet cards/arrows were not re-checked after the card width/height/text changes; iPad `lg:`-below rules still use the old 571×289 cards.
4. The HeroCaptions assume the vertical cut times above; horizontal video may still carry burned-in captions (not touched). Real-iPhone check of caption sync and the corner icon spacing pending.
5. Hero videos: old 171 MB horizontal + original uploads live only in `backups/video` and the user's Downloads; the custom Swift H.264 encoder lived in the scratchpad (`encode.swift`, AVAssetWriter, bitrate arg) — avconvert preset 1080p gave 56 MB. No ffmpeg on the machine.
6. Cleanup candidates: `public/font-test.html`, unused SVGs, old backups (several GB incl. `backups/video`), `tools/cloudflared` tunnel when the user says "cierra el enlace".
7. Previously open and still true: Contact backend (`contact.php`, `server/dev-mock-server.js` on 8788), desktop footer vs Figma mismatch, Services heading sizes vs frames.

## C. Exactly what to tell the next session

> Read `HANDOFF.md` (sections 0 and A first). Start `dev-tunnel-open`, and if a page is blank check the `main.jsx?t=` entry and restart the server. The site is **cream `#fffef3` with brown `#4b2323` ink** (no black). Work mostly on iPhone (402px, `max-[430px]:`) and tweak by percentages; measure everything in the browser pane at 402/820/1420, back up the file before each edit, and report numbers. The user's last request was testing the Caudex/Rosarivo serif (see A2: waiting for their choice); before that, Services desktop card spacing.

---

# Older handoff (2026-11-10) — partly superseded

**Stack:** React + Vite + Tailwind **v4** + React Router + `motion`. No git repo. Design source: Figma file `ndLa7akaqHmCBBmkVqGHT1` ("inspo - Santa Luz"), page "Mainboard". Pages: Home, Films, Services, About, Contact (`src/pages/*.jsx`), shared `Header`, `Footer`, `NewsletterSignup`, `MobileMenu`.

**Start of a new session:** read this file, then run the dev server (`preview_start` with name `dev`, port 5173; never raw Bash). The server dies between turns — if localhost fails, start it again. Reset emulated viewport with `resize_window` preset `desktop` when done testing.

---

## 1. Tools and how to work

**Figma (file `ndLa7akaqHmCBBmkVqGHT1`, tools `mcp__56a5936b-…`):**
- Read geometry: `use_figma` (load skill `figma:figma-use` first; pass `skillNames: "figma-use"` and a `description`). Read-only scripts: `getNodeByIdAsync(id)`, walk children, `absoluteTransform` minus the root's gives frame-relative x/y. Instance text and nested groups need `findAll`.
- Screenshots: `get_screenshot` (returns a short-lived URL; `curl -sL -o file.png URL`, then `Read` the PNG).
- Assets: `download_assets` with `defaultFormat: "svg"` returns `svgAssets` URLs for vector layers (the clean vector, not the page-wrapped `export`). Used for the Services card borders.
- `get_design_context` needs the skill `figma:figma-design-to-code` first; it returns "sparse" for big frames, so `use_figma` is usually better.
- Figma rotation sign: node `rotation` is counter-clockwise; CSS `rotate()` is clockwise. Compute the CSS angle as `atan2(m10, m00)` of the vector's `absoluteTransform`.

**Measure the live DOM, never eyeball.** In the browser pane: `resize_window` → `navigate` (reload) → `javascript_exec`. First line of measuring scripts: `document.documentElement.style.overflow='hidden'` (the pane scrollbar skews widths). `getBoundingClientRect()` doesn't serialize; copy fields out. A `screenshot` forces a real paint (CSS transitions and rAF don't advance otherwise). Page can serve stale HMR on the first navigate after an edit; reload once more.

**Tailwind v4 gotchas:**
- `max-[N px]` is exclusive (`width < N`); to include N use `max-[N+1px]`. `min-[N px]` is inclusive.
- Same-property classes at different variants can lose to each other by CSS order (`lg:` vs `min-[1201px]:` etc.). Use disjoint ranges: `lg:max-[1201px]:` + `min-[1201px]:`, or `min-[900px]:max-[1279px]:`.
- Use `_` for spaces inside arbitrary `calc()`/`clamp()`. `container-type` + `cqw` units work (used on cards and form fields).
- Arbitrary `w-[…]` does NOT reliably beat a base `w-full` in the same element — put the formula in the base class.
- Vite inlines small SVGs as data URIs (selectors like `img[src*=arrow]` won't match; use a class).

**Font-metrics spacing method** (Figma text uses cap-height/baseline trim; CSS line boxes don't): cap-top offset = `halfLeading + (ascent − actualCapAscent)`. At lh 1.4 the cap-top offset ≈ 0.3457·fs for Gambarino (12.1 @35px), 0.3612·fs for Space Grotesk (18.06 @50px, 14.44 @40px), baseline→box-bottom ≈ 0.3143·fs (Gambarino) / 0.339·fs (Space Grotesk). Space Grotesk 18px lh 1.4: cap offset 6.5, baseline→bottom 6.1.

**Figma frame quirks:** frames' absolute y values predate the header spacing rule below, so compare live positions to frame positions **after subtracting the known offset** (e.g. frames put the first text at y=272/282/292; we put it at 221.5). Frame page heights usually include their own bottom padding we replace with the footer rule. Some frames are stale duplicates of older ones (e.g. 950/899 frames still show 50px headings).

**Sizing philosophy (user, evolved):** originally "fixed px per tier, jump at breakpoints". In this session the user explicitly asked for **gradual (linear) interpolation between Figma frames** in many places (Films project spacing, Services scaling, footer heading/icons, arrows). Rule of thumb now: if the user gives frames at several widths, interpolate linearly between them with `clamp()`; hold values outside the frame range; match every frame exactly at its own width (verify by measuring). Don't invent scaling where no frame exists.

**Vocabulary:** "tablet format" = everything below 1024px (hamburger header, 32px margins, frames named "Tablet"), including phones. Frames are named at `breakpoint − 1` (1023, 899, 699…) when a layout starts below a breakpoint.

---

## 2. Global rules agreed this session

- **Header** (`Header.jsx`, `MobileMenu.jsx`): hamburger below `lg` (1024). Below 1024: `px-[32px] pt-[32px] pb-5`; logo 118×95; hamburger `mt-[5px]` (x=right margin, y=37). ≥1024: `px-4 pt-5` (153px tall). Header text is "LET'S TALK" (already in code).
- **First element under the header (tablet format, every page):** cap-top at **221.5px** from the page top (logo bottom at 127 → **94.5px**; was 90, +5%). Implemented per page with the font's cap offset: About `pt-[216.4px]` (`max-[769px]:pt-[216.7px]`, 19/18px text), Films first section `pt-[209.4px]`, Contact `pt-[211.1px]` (≤428: `pt-0` + h1 margin `calc(221.5px − 0.3457em)`), Services `pt-[calc(221.5px − 0.3612·h1font)]`. Desktop values are per Figma (About 241.9/236 etc. unchanged).
- **Footer spacing rule:** in tablet format the last content element sits **170px** above the footer's divider line (page spacer `h-[55px]` + footer's own 115px; i.e. footer `pt-[125.6px]`, divider at +10.6px above the heading). Page bottom below the footer content: footer `pb-[41px]` (frames end 45px below). Footer isologo→previous row gap was reduced by 70px at the user's request (isologo at +333 from the divider line, tagline cap +444).
- **Desktop (≥1024) footer is untouched** (tiers 1024–1200 and ≥1201; user said no changes there). Known pre-existing mismatch of the ≥1201 footer vs Figma (newsletter y 282 vs 261, extra 20px bottom) is still open.
- **Margins below 1024:** 32px on every page (About/Films/Contact/Services/footer). Desktop margins stay per page (Services 75px; About/Films/Contact formulas below).
- **Colors:** orange `#F75737`, cream `#FFFEF3`, black `#161616`. Fonts: Space Grotesk, Gambarino (serif), Instrument Serif (older, being replaced), Gambarino used for card/paragraph serif text on Services.

---

## 3. Footer (`src/components/Footer.jsx`, `NewsletterSignup.jsx`)

One component, tiers by width:

| Width | Layout |
|---|---|
| ≥1201 | original desktop footer (text links, underlines) |
| 1024–1200 | "Footer 1200" tier: 16px margins, 40px hand-drawn icons right, newsletter centered at row top |
| 769–1023 | tablet A: row = left block (147px: icons + copyright, nowrap) · flex spacer with 1px × 153px vertical divider at its centre · right column (newsletter `w-[min(440px,max(395px,calc(100%_-_264px)))]`, heading centered, single line, 30px); isologo then 35px tagline |
| ≤768 | tablet B: heading breaks into two lines ("Join our monthly / newsletter", lh 1.2, left aligned, +4px), newsletter 25px lower, divider 180px tall starting 4px higher; isologo gap 171.8 |
| ≤674 | mobile footer: column order newsletter → 501px horizontal line → 50px icons (20px apart) → isologo → two-line tagline ("Shaping Stories From / the Ground Up") → copyright (centered) |
| ≤465 | form fills the column (402px max), **aspect `402/63`**, placeholder/arrow/padding scale with the form via `cqw` (`NewsletterSignup` has `container-type: inline-size`); heading `clamp(23px,(100vw−64)/11.79,30px)` ("shrink to fit", wraps to two lines below ~335px), tagline `min(35px,(100vw−64)/8.982)`, icons `clamp(35px…50px)` below 390, gaps/margins in `em` of those fonts; footer top gap 150px→140px by 320 |

Copyright text kept as "© 2026 / SANTA LUZ LLC. / All Rights Reserved." (Figma literally shows "2026 ©SANTA LUZ LLC." — looks like a typo; not copied).

---

## 4. Pages

### About (`About.jsx`)
- Margins 32px <1024; desktop formulas unchanged (`min(8.33%,max(8.54vw−11.5px,15.9vw−99.8px))` 1319→1024).
- Paragraph 19px (769–1199), 18px ≤768 (`max-[769px]`), 20px ≥1200. Photo ("BTS") aspect `959/469` (≤465: `2.035`; ≥1024: 1217/625).
- Gap paragraph→photo (`mt` on the second section, tuned per band to land on frame photo tops): `93.1px` (901–1023), `97.9px` (769–900), `88.6px` (751–768), `86.6px` (≤750), `83.8px` (≤465). Spacer to footer `h-[55px]` (tablet) / `lg:h-[240px]`.
- Frames matched: 1440/1200/1024/1023/800/768/750/730/675/674/430/390/320. Footer frame data above.

### Films (`Films.jsx`)
- Thumbnail below `lg`: `aspect-[959/450]` full content width (frames 959×450 at 1023, 786×369 at 850…); desktop thumb shrink (1270→1024) unchanged: `clamp(422px,calc(72.36vw−318.9px),600px)`.
- **Gap between side-by-side text column and thumbnail:** 90px ≥1320 easing down to **67.9px at 1024**; below 1024 the paragraph/credits row keeps a **67.9px** minimum between paragraph and credits (`gap-x-[67.9px]`).
- **Credits stack under the paragraph at ≤875px** (`max-[876px]:` classes): paragraph 594px, credits 30px (baseline→bar) below, thumbnail 60px below credits (Figma `1780:2239`).
- **Space between projects (padding-top + bottom, user-specified as % of the original 290 = 120+170):** ≥1201 original 120/170; 1200→1024 eases 5%→15% less (114/161.5 → 102/144.5); ≤1023 20% less (96/136) down to 875, then eases to **30% less (84/119) at 430** and holds. First section's top keeps the header rule.
- Projects: "Pantanal Man" is now **Comitiva** (title; assets renamed `public/video/comitiva-teaser.mp4`, `comitiva-poster.jpg`).

### Contact (`Contact.jsx`)
- Below `lg` follows Figma `Contact / Desktop / V5` at 800 (node `1596:8452`): h1 30px (35 desktop), email 20px regular, fields: name 320px, others 450px wide, 40px apart, text inset 30/24.5px, button indented 19px, photo landscape 736:360 (`aspect-[736/360]`, ≤465 `2.035`), 100px gap form→photo, 55px spacer. Heading→email `mt-[11.4px]`, email→form `mt-[51px]`.
- **Form scales proportionally** once the column is narrower than 450px: `container-type` on the form; field height by `aspect`, text `min(18px,4cqw)`, insets `min(30px,6.667cqw)`. h1 shrinks to fit ≤428 (`(100vw−64)/12.17`). No Contact frames exist below 800.
- Desktop (≥1024) untouched (fields 345/550, gaps 50, portrait photo 563×629.8, row at ≥1408).

### Home (`Home.jsx`)
- Hero background: `public/video/hero-loop.mp4` = **new "Website Video Loop"** (49.17s, 1920×1080, H.264 `veryslow` crf 14, no audio, `faststart`, 171MB) with `hero-poster.jpg` regenerated from its first frame. Recompress command (same as before): `./node_modules/ffmpeg-static/ffmpeg -y -i "<src.mp4>" -an -vf format=yuv420p -c:v libx264 -preset veryslow -crf 14 -movflags +faststart public/video/hero-loop.mp4` (~3 min). The previous video is gone (only a scratchpad copy). The captions burned into the video's bottom-left corner get cropped on narrow screens; I tried `object-left-bottom`, user said **undo** — framing is the original `object-cover` centered. Open question: scale the caption separately would need a caption-free video.

### Services (`Services.jsx`) — the big one
Figma frames (all "Services / Desktop / …"): 1440 `1877:3024`, 1280 `1842:2958`, 1024 `1843:3075`, tablet 1023 `1851:3465`, 950 `1852:3705`, 899 `1856:3817`, 700 `1860:3926`, 500 `1908:3302`, 430 `1860:4031`.

Structure: heading "What We Do" · two cards (zigzag) with two curved arrows · "How We Work" (icon + heading + paragraph, copy ends with a period now) · contact band (orange text, button, hands icon) · footer.

- **Side margins** 75px ≥1024, 32px below. Container `max-w-[1290px]`.
- **Heading "What We Do"/"How We Work":** 50px ≥1024; **40px 1023→700**; shrinks to **35px at 430** (`clamp(35px,35+0.01852·(100vw−430),40px)`). User said "keep 40 for now" although frames 950/899 still show 50 — revisit when they update those frames.
- **Cards:** 571×289 box (aspect `571/289`), `container-type:inline-size`; title `7.005cqw`, description `6.1296cqw` (=40/35px at 571). Card **width** `min(100%,571px,max(60.8%+63.3px,31.1%+252.2px))` → 571 from 899 up, 450 at 700, 366 (= full column) at 430, full column below. Always zigzag: card 1 `self-start`, card 2 `self-end`; vertical gap `clamp(50px,50+0.1111·(vw−430),80px)`; heading→cards `mt` 43.1 (≥1024) / 53.4 (899–1023) / 46.4 (700) / 48.1 (430) interpolated.
- **Card borders:** new Figma art `src/assets/card-border-v2.svg` (571×65, rounded bracket with gap + 35px arms), used four times with flips (exported from `1856:3849` / `1856:3833`): Originals top `-scale-x-100`, bottom `-scale-y-100`; Commissioned top none, bottom `-scale-100`. Old `card-border-top-left/bottom-left/bottom-right.svg` are now **unused** (could be deleted).
- **Arrows** (`arrow-curved-orange-tight.svg` = my hand-drawn orange arrow cropped to viewBox `13.2 32.7 486.6 447.7`, box 142.56×131.16): `arrowLayout(vw)` + `useArrowLayout` position two `<img>` via JS (left/top/width/height/rotate, origin top-left). Keyframes (rel. to card container top-left) at 1440, 1280, 899, 700, 500 with angle, `sx`, `sy`; linear between; above 1440 hold; below 500 they keep 500px proportions to their card, scale with the cards, and **disappear when the drawn arrow (hull outline, `ARROW_HULL`) crosses the 32px page margin or touches a card** (hides at ≤495px). At 500 the arrow is narrower (47.5×72.9, 148.19° / −30°).
- **How We Work:** ≥1280 row (icon at 75px left, art flush at 94; heading right-aligned; paragraph 746px; container 220px high); 900–1279 row with paragraph `clamp(539→746)`; **<900 stacked**: icon (right-aligned, 130×156 at 899/700 → 105×126 at 430), heading, paragraph (width W−101 at 899 → full at ≤700, font 35→27.58→25px, bottom margin tuned to hit frame section heights 855/755/787); paddings 200→160→140.
- **Contact band:** transparent; text 50px (≥1280, side by side with hands icon right, container min-w 1167), 40px (≤1279, stacked: hands icon first, 180px box, `-ml-36px`; 35px at 430). CONTACT button cream pill (`button-contact-cream.svg`, orange label): 140×71/18px at ≥899, 110×56/15px at 700, 100×51/13px at 430, interpolated. Bottom pad: desktop band `pb-[200px]` then **300px black spacer** then footer; tablet `pb-0` + 55px spacer (footer rule).
- **Color wash:** fixed backdrop `div` (`-z-10`, 1s `cubic-bezier(0.25,0.1,0.25,1)` like Films) turns orange when the band's top passes mid-screen and back to black when the band's text reaches **150px from the top** (`TEXT_TRIGGER`); if the footer is ≥120px in view it is forced black with a 0.35s transition. Sections are transparent.
- Measured/verified at 1440, 1280, 1024/1023, 950, 899, 700, 500, 430, 320 (see frames above). Below 430 everything keeps scaling to fit (cards = column; verified no sideways scroll at 301px).

---

## 5. Assets added this session (all under `src/assets/` unless noted)

`button-contact-cream.svg`, `arrow-curved-orange.svg` (512 canvas, current: tapered tail, ~24% thinner), `arrow-curved-orange-tight.svg` (used), `card-border-v2.svg`, `footer-icon-instagram.svg`/`footer-icon-mail.svg` (earlier), `public/video/comitiva-*`, new `hero-loop.mp4`/`hero-poster.jpg`. The arrow generator scripts lived in the scratchpad (not saved): outline = Bézier centreline (18,476)→(484,72) with width ramp `0.76·(7+9.4·ease(t/0.62) …)`, arms taper 15→~11.6 px, jittered edges, seeded LCG; the SVG is the source of truth now.

**Figma file edit:** vector "Question Mark Trace" (orange, hand-drawn, on page Mainboard; node ids change — find by name) created for the user; three roughness passes, final = seed 11 version.

---

## 6. Open questions / next steps

1. **Heading sizes** on Services below 1024 (40px kept; frames 950/899 say 50px).
2. **Frames below 430** (Services, others) don't exist; cards/arrows just keep fitting the column. The 430 frame has no arrows.
3. **Services 1024/1023 arrow frames** are no longer followed exactly (arrows follow the 1440/1280/899/700/500 nodes only). The user can re-add them.
4. **Contact and About frames below 700/430** don't exist; Contact form scales proportionally by my extension of the footer approach.
5. **Films** tablet frame (`1594:1947`) still shows 265px gap above the footer and 40px at the bottom; page uses the agreed 170 + 41. The user-chosen spacing steps (5/15/20/30%) intentionally differ from Figma's numbers.
6. **Desktop footer ≥1201** vs Figma (see §2). **Header** tablet frame heights vary (141 vs 135) — header now follows the 32/32 frames.
7. **Home hero video:** captions baked into the video get cropped at narrow widths (no fix applied).
8. Unused: `src/assets/card-border-top-left.svg`, `card-border-bottom-left.svg`, `card-border-bottom-right.svg`, `icon-instagram.svg`, `icon-mail.svg`, `arrow-curved-orange.svg` (512 version; only the `-tight` one is used).
9. `HANDOFF.md` earlier notes still valid: contact form backend (`contact.php`, `schema.sql`, mock server `npm run mock-server` port 8788), hamburger→X morph (`MenuToggle`, 0.15s), Films scroll color wash (`useScrollColorWash`).

## Exactly what to tell the next session

> Read `HANDOFF.md` first. Figma tools are the `mcp__56a5936b…` set (`use_figma` with skill `figma-use`, `get_screenshot`, `download_assets`) and need `fileKey` `ndLa7akaqHmCBBmkVqGHT1`. Measure with the live DOM (hide the scrollbar first). Tablet format = below 1024px: 32px margins, first text cap-top at 221.5px, footer 170px rule. Interpolate linearly between the user's Figma frames and verify each frame width by measurement. Tailwind v4 `max-[N]` is exclusive. Services, Films, About, Contact and the footer are done down to the frames listed above; ask for frames before designing anything narrower.


---

## 7. Consistency pass (2026-11-10, after the handoff above)

Backups to undo it: `backups/README.md` (`before-suggestions/`, `before-layout-steps/`).

- **Header:** fixed bar, solid in the page color from `lg` (1024) up; logo/nav/CTA flip cream<->ink with the backdrop via `.hdr-img` (filter driven by `--hdr-dark`/`--hdr-orange` in `index.css`); logo is the 118x95 tablet mark at every width; CTA 165x57 with 15.17px label, nav 15.17px; CTA art = Figma node 1052:943 (`cta-circle-v2.svg` / `cta-circle-filled-v2.svg`). Pages set `data-header-tone` / `--header-bg` on `<html>` (Films, Services) or pass `barColor` (About, Contact).
- **Type roles/weights:** Gambarino = headings (incl. Services card titles), Space Grotesk = body at 400; 500 only for small labels/buttons; Services statement is 400 (300 looked thin). Space Grotesk loads 300-700.
- **Desktop layout (>=1319px):** all pages share one container (max 1290, side margin 110 -> 75 between 1319 and 1440, so content starts at x=75 at 1440 and at 315 at 1920). About photo 410 -> 500, Films thumbnails 600 -> 690, Contact photo 563 -> 653 wide so gaps stay. First text cap-top = 235px on every desktop page; gap above the footer = 200px (Services: 200 orange under CONTACT, then 200 black). Tablet rules (below 1024) unchanged.
- Gehl reference (measured): left edge 72px, sizes 12/14/15/18/28/40/60, weights 400 (+600 for small UI), display line-height 1.1, body 1.25.
- **Later in the same pass (desktop >=1024 only):** body text on dark = weight 450 (Space Grotesk variable 300..700); scroll-to-top on route change (`App.jsx`); Services big text 50 -> 42px (headings + statement) and "How We Work" paragraph 26px; Films/Contact titles 38px (30px read too close to the 18px body); desktop headings line-height 1.15, body 1.3 (Films, About); Films text column 450px and thumbnails 720px at 1440 (gap 120); cap-top 235 kept via per-page padding-top.
- Decided: About has NO heading.
- All backups listed in `backups/README.md` (before-suggestions, before-layout-steps, before-type-scale, before-title-scale, before-heading-leading, before-measure-leading).

- **Tablet/phone header (below 1024px):** same fixed bar as desktop, solid in the page color (transparent on Home), with 32px of space on all four sides (logo at 32/32, hamburger 32px from the right, 32px under the logo; bar is 159px tall). `Header.jsx`: `px-[32px] pt-[32px] pb-[32px] lg:px-4 lg:pt-5 lg:pb-5`.
- **Hamburger "X" colour fix:** `MenuToggle.jsx` now colours the bars through the SVG's `color` + `fill="currentColor"` (motion's `style.fill` did not update when the menu opened, so the X stayed cream on the cream overlay). Open = `#161616`; closed follows `--hdr-dark`.
- **Tablet/phone were left as they are on purpose:** only desktop (>=1024) got the shared left edge, 42/38px titles, 1.15/1.3 line-heights, narrower Films columns, 235px start height and 200px footer gap. Possible later: tighter heading line-height (1.15) and slightly smaller titles on tablet/phone.
