# A E Talley Construction website

Static site (HTML/CSS/vanilla JS, no build step). Open `index.html` through any static server:

```
python3 -m http.server 8765
```

## What's here

- `index.html`: the one-page site.
- `assets/css/site.css`, `assets/js/site.js`: styles and interactions (GSAP ScrollTrigger + Lenis, vendored in `assets/vendor/`).
- `assets/hero/d` and `assets/hero/m`: 120 WebP frames each (desktop 16:9, mobile portrait crop) cut from A E Talley's own 4K drone clip of Girard II (`GIRARD-12.25.22-compressed-2.mp4` on aetalleycms.com). The hero scrubs through them on scroll.
- `assets/img`: every photo comes from aetalleycms.com, converted to WebP. YouTube thumbnails come from the company channel.
- `assets/video/crew.mp4`: the West Chester clip from their site, re-encoded without audio.
- `assets/brand`: the current logo PNGs and the refined-mark SVGs (concept).

## Sections

1. The hero scrubs the drone pull-back across three chapters: the tagline, the Girard II caption, then "On time. Within budget." with stats.
2. A statement whose words fill in as you scroll.
3. Projects: a horizontal rail, pinned on desktop and swipeable on mobile. Each card opens a photo gallery.
4. A services bento with 5 services.
5. A before/after drag-compare with 3 pairs.
6. A marquee of residential photos.
7. About Anthony, with the crew video and commitments.
8. Video testimonials and project films (YouTube, privacy-enhanced embed).
9. A contact form. It currently opens a mailto draft, so it needs a form backend before launch.

## Still to do

- [ ] `brand.html`: the logo refresh concept page for Anthony. The mark SVGs are done (`assets/brand/mark-refined*.svg`). The page still needs a current-vs-refined comparison, lockups, a small-size test, palette, type, and mockups (business card, jobsite fence banner, social avatar).
- [ ] Higgsfield, which has to use the **second Higgsfield account** for credits (the client's instruction). Reach it through the Composio `higgsfield_mcp` toolkit, account `higgsfield_mcp_unoped-sorage` (alias `account-2`, Creator plan). Possible uses:
  - [x] upscale the project photos 2x. Done 2026-10-24: 24 images went through the ByteDance upscaler at 4K and were downsampled to `*@2x.webp` (1700px; Anthony's portrait 820px). They are wired in through `srcset`, and the before/after slider uses the @2x files directly. Cost: 48 credits. The originals are unchanged. The marquee images also have `srcset`, but at 340px wide the browser rarely needs the 2x file.
  - photoreal brand mockups (truck wrap, jobsite signage) for the logo concept
  - an OG/social cover image
- [ ] Connect the contact form to a real backend (Formspree, Netlify Forms or similar).
- [ ] Confirm facts with the client:
  - Sydenham unit counts (their site says both "6-unit" and "4-unit with 23 bathrooms")
  - "25+ years" (their About page) vs "since 2008"
  - the street address for the footer
- [ ] Pick hosting and the domain cutover (current domain: aetalleycms.com, on WordPress).

## Brand tokens

Maroon `#791E2E` (sampled from the logo), tower gray `#6D696C`, graphite `#111012`, concrete `#D2CDCF`. Type: Archivo (expanded widths for display), JetBrains Mono for spec lines. Sharp corners everywhere. The logo's striped roof becomes a diagonal hatch motif.
