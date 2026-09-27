---
name: ui-redesign-review
description: Review, critique and redesign UI screens, especially mobile and e-commerce product pages, with a 15-point UI/UX checklist (from UX Peak's product-page redesign) - icons over images, product photo, alignment grid, color and contrast, typography, labels/badges, title, paragraph text, review placement, feature icons, dividers, spacing, redundant labels, quantity/price logic, and the buy button - plus 3 UX upgrades (content card with sticky title, sticky buy bar, one-tap preset options). Use it whenever the user shares a screenshot, mockup, Figma export, URL or HTML/CSS/React page and wants it checked, fixed or made to look more professional, and when building a new product or detail page from scratch. Triggers include "ช่วยดู UI หน้านี้หน่อย", "หน้านี้ผิดตรงไหน", "รีวิวดีไซน์", "ปรับหน้าเว็บให้สวย/ดูโปรขึ้น", "redesign หน้าสินค้า", "ตรวจ UX/UI", "what's wrong with this design", "make this page look better" - even if the user never says "review".
---

# UI Redesign Review

A repeatable way to find what is wrong with a screen and fix it the way a senior product designer would. The checklist comes from UX Peak's redesign of an "ugly" grocery product page, where 15 mistakes were fixed one by one and then 3 UX upgrades were added (see `references/worked-example.md` for that before/after, with real values).

Three beliefs drive every check. Keep them in mind when a situation isn't covered below:

1. **Design for the system, not one screen.** Real products swap images, names and prices. A layout that only works for the one mockup in front of you is broken.
2. **Users feel problems they can't name.** Slightly-off alignment, heavy dividers or shouting colors make a page feel less calm and less trustworthy, even when nobody can say why.
3. **Every change must make the product easier to understand, trust or act on.** "Looks nicer" is a side effect, not the goal. Explain each fix in those terms.

## Workflow

### 1. Look at the actual design

Critique what users see, not what you imagine from a description.

- **Screenshot / image**: study it closely. If text or icons are small, crop or zoom before judging them.
- **HTML / CSS / React / Tailwind**: read the code *and* render it if you can: `python scripts/screenshot.py page.html before.png` (mobile 390x844; add `--desktop` for 1440x900). Many problems (misalignment, weak contrast, crowding) are only obvious in the render. The script saves the full page plus `before-first-screen.png`, which shows what users see without scrolling and where fixed bars really sit. If it warns that fonts or images failed to load (common in sandboxes), the render uses fallbacks, so judge those parts from the code and say so.
- **URL**: screenshot it the same way if the network allows; otherwise ask for a screenshot.
- **Figma link**: you usually can't open it directly; ask for a PNG export of the frame.

### 2. Understand the context without interrogating

Infer what the screen is for, the platform (mobile app, mobile web, desktop), the audience and any brand constraints from the design itself. Ask only when a fix depends on the answer (for example "is this green a brand color you must keep?").

### 3. Run the 15-point checklist

Go through every check below. For each one, decide: **fine** (note it briefly or skip it) or **problem** (write it up). Don't invent problems to fill the list; a check that passes is useful information too. Then rank the problems by how much they hurt understanding, trust or action, which is not necessarily checklist order.

Most checks apply to any screen. The e-commerce ones (2, 9, 14) generalize: the main visual must support the content and work across the whole catalog/system; key decision info belongs where the decision happens; copy and labels must stay true when the user changes state. If a check genuinely doesn't apply, skip it rather than stretching it.

### 4. Consider the UX upgrades

After the fixes, look at the 3 upgrades. Suggest only the ones that help this screen and say why.

### 5. Deliver

Write the review in the format under "Output format". If the user has code, or asks for a mockup or "fix it", implement the changes (see "Implementing the redesign"), render the result and compare it with the original before you hand it over.

## The 15-point checklist

Each check lists what to look for, why it matters, and a default fix. The defaults are starting points: adapt the values to the design's existing scale and brand.

### 1. Icons lost in the image
- **Look for**: back, favorite, share or cart icons sitting directly on a photo. They may be visible only because *this* photo happens to be dark.
- **Why**: product images change. On a bright image (a pineapple on white) bare white icons disappear, and navigation breaks.
- **Fix**: put each icon in its own container: a 36-40px circle, white at ~85-95% opacity (or a blurred backdrop), dark icon, thin 1px outline or soft shadow. Mentally test it on a very dark and a very bright image.

### 2. The main image
- **Look for**: no clear focal point (the product fills the frame edge to edge); the subject isn't the product (hands, props, lifestyle scene); a picture that doesn't match how it's sold (one strawberry for a product sold by weight); an artificial-looking or inconsistent background.
- **Why**: the image is the largest element, and it creates emotion and trust. It also never lives alone: it will sit in grids next to other products, so a unique background or style per item makes the whole catalog look messy.
- **Fix**: an isolated product, shown the way it is sold, on a clean, consistent light background (for example warm off-white `#F5F0F2`), with the same lighting and angle across the catalog. Lifestyle shots can go in a secondary gallery.

### 3. Alignment and grid
- **Look for**: elements a few pixels off from each other, different left/right margins between sections, and a mix of centered and left-aligned text blocks.
- **Why**: users may not consciously notice misalignment, but they feel it. The screen looks less structured and less trustworthy.
- **Fix**: one content edge. On mobile use 20-24px side margins, and snap labels, title, text, icons, price and button to it. Left-align text blocks. Use one spacing scale (4/8/12/16/24/32).

### 4. Color
- **Look for**: neon or oversaturated colors, too many accent colors, color on unimportant things, and weak contrast.
- **Why**: loud colors make text harder to read and flatten the hierarchy, because everything competes for attention. The color should support the product, not overpower it.
- **Fix**: a softer palette that fits the product and brand (natural tones for food). Reserve one accent for the primary action, use neutral grays for secondary information, and keep status colors such as a red discount badge small. Check contrast with `python scripts/contrast.py FG BG`: body text needs ≥ 4.5:1, and large text and UI parts need ≥ 3:1. Example: white on neon green `#00BF1C` is ≈ 2.5:1 (fails); white on olive `#556800` is ≈ 6.2:1 (passes). Measure instead of trusting your eye or a reference design: even the polished redesign in the worked example has two pairs just under AA.

### 5. Typography
- **Look for**: several font families or inconsistent styles.
- **Why**: fonts set the feel of the whole product, and mixed styles make a page look unfinished.
- **Fix**: one strong family (such as Lato, Inter or Mulish) that has real glyphs for every language on the page (for Thai, see "Beyond the checklist"). Build hierarchy with size, weight, color and line height; established apps typically use one typeface in several weights. A mobile starting scale:

  | Role | Size | Weight | Notes |
  |---|---|---|---|
  | Title | 20-24px | 600 | sentence case |
  | Price | 20-22px | 700 | |
  | Body | 14-16px | 400 | line-height 1.5 |
  | Label | 11-12px | 600 | uppercase, letter-spacing 0.5-1px |

### 6. Labels and badges
- **Look for**: small uppercase labels with cramped letters, and badges that say too much ("20% OFF DISCOUNT" plus an icon).
- **Why**: badges must be understood at a glance. A wordy badge steals attention from the product.
- **Fix**: add letter-spacing to small caps labels. Cut badges to 2-3 words ("20% off"), drop redundant icons, and keep them visually lighter than the title.

### 7. Title
- **Look for**: a title barely larger than the body text, a title competing with a badge or the button, all caps, or a title that hard-codes something the user can change (see 14).
- **Why**: the title tells users what they're looking at. It should stand out without shouting.
- **Fix**: a clear size/weight step above the body, sentence case, and at most 2 lines.

### 8. Paragraph text
- **Look for**: tight line height, text too dark or heavy, very long lines, and wordy copy.
- **Why**: "headlines attract attention, paragraphs support understanding." Dense text feels like effort and gets skipped.
- **Fix**: line-height 1.4-1.6, a slightly softer color (≈ `#6B6B6B` on white, still ≥ 4.5:1), and 45-75 characters per line. Tighten the copy: shorter, friendlier and concrete.

### 9. Information placement (reviews and trust)
- **Look for**: the rating or other trust signals (delivery, returns, guarantees) far from the product name.
- **Why**: at the moment users read the name, they ask two questions: what is it, and can I trust it? Reviews are one of the strongest trust signals in e-commerce.
- **Fix**: put the rating directly under the title. In general, place information where the user needs it for the decision.

### 10. Feature icons
- **Look for**: an icon set with mixed colors, mixed styles (filled, outline, duotone) or mixed weights, or a benefits block that dominates the screen.
- **Why**: icons that don't share one visual logic look noisy and cheap.
- **Fix**: one style (usually outline), one color (a muted brand color or a neutral), and the same size (20-24px) and stroke. Pair each icon with a short label, in a compact row or as chips. Colors are allowed, but only intentionally.

### 11. Divider lines
- **Look for**: dark, heavy dividers.
- **Why**: strong lines chop the page into harsh blocks instead of one smooth experience.
- **Fix**: remove dividers where spacing already separates the content. Otherwise use 1px in a very light gray (≈ `#EEEEEE` on white). Small details like this are what make an interface feel premium.

### 12. Spacing balance
- **Look for**: gaps that are too big in some places and too small in others, and related items that aren't grouped.
- **Why**: white space in the wrong place makes a layout feel disconnected.
- **Fix**: group by proximity, with small gaps inside a group (8-12px) and larger gaps between groups (20-32px), all on the one scale.

### 13. Redundant labels
- **Look for**: labels such as "Price:" or "Description:" on content that already explains itself, and inconsistency (a label on the price but none on the quantity).
- **Why**: a number with a currency symbol is obviously a price. Extra words add noise.
- **Fix**: remove the label. If screen readers need it, use `aria-label` or visually-hidden text instead.

### 14. Quantity and price logic
- **Look for**: a title that includes a quantity or variant the user can change ("Strawberries - 1 kg" above a quantity selector), a price far down the screen, a missing unit, or a hidden original price.
- **Why**: when the quantity changes, the title becomes misleading. Users want to know what it is, how good it is and how much it costs, all at a glance.
- **Fix**: the title names the product only. Put the unit with the price ("$6.20 per kg") and inside the selector ("1 kg"). Move the price up near the title and rating, and show the original price struck through next to the sale price.

### 15. The primary action (CTA)
- **Look for**: an all-caps, oversized or neon button that shouts; a quantity selector far from the button; no total shown before tapping.
- **Why**: the CTA should be the most important action on the screen without being aggressive. Users choose how much, then add to cart, so those two controls belong together, and seeing the total removes uncertainty.
- **Fix**: sentence case ("Add to cart"), at least 44-48px tall, and the accent color with good contrast. Place the quantity selector right next to the button with the unit inside ("- 1 kg +"), and show the total in the button ("Add to cart · $18.60").

## Beyond the checklist

The 15 checks are a floor, not a ceiling. Also look for:

- **Touch targets** under 44x44pt (iOS) or 48x48dp (Android), and tappable controls packed closer than 8px.
- **The first screen**: can users see what it is, how good it is, what it costs and the main action without scrolling?
- **States** that are hard to tell apart: selected vs unselected, disabled, sold out.
- **Content that contradicts itself**: a variant in the name that differs from the photo, or a discount % that doesn't match the two prices.
- **Pushy patterns**: fake urgency ("TODAY ONLY!!!" with no real deadline), or options preselected for the user.
- **Non-Latin scripts**: use a family with proper glyphs. For Thai, try IBM Plex Sans Thai, Noto Sans Thai, Anuphan, Sarabun or Prompt. Give Thai text more line-height (≈ 1.6-1.8), because stacked vowels and tone marks collide at Latin settings.

## The 3 UX upgrades

Fixing mistakes is where many redesigns stop. These make buying genuinely easier:

1. **Content card over the image, with a sticky title.** Put the details in a card with rounded top corners (radius ~24px) and a subtle shadow, so the image and the details each have their own space. While scrolling, the card slides up over the image. Once the image is gone, the product name moves into the top bar and stays there, so users never lose context.
2. **Sticky bottom action bar.** Keep the quantity selector and the CTA always visible (include safe-area padding on phones). Users often decide only after scrolling through details, reviews or "Often bought with", and they should be able to act at that moment.
3. **One-tap preset options.** Offer the common choices as chips, for example `0.5 kg Snack $3.10 · 1 kg Regular $6.20 · 2 kg Family $12.40 · 3 kg Party $18.60`, ideally based on real purchase data. Keep the stepper for custom amounts. It's a small change with a real business impact.

Related ideas that fit the same thinking: an "Often bought with" row using the same photo style, and keeping the whole catalog visually consistent.

## Output format

Reply in the user's language. Thai users get Thai, but keep common UI terms such as CTA, badge and grid in English when that reads naturally. Be specific: name the element and where it is, and give concrete values (px, hex, font weight, copy) with before → after.

Match the length to what was asked. The user has to read the whole reply, and a long one buries the fixes that matter:

- **"What's wrong with it?" (a review)**: use the template below. Merge related findings (one "color and contrast" item, not five), give each one line of why and a concrete fix, and aim for something the user can read in about 3 minutes. Offer deeper detail, such as a full token list or every measurement, instead of including it.
- **"Fix it" / "redesign it"**: the changed page is the deliverable. Reply with where the files are, the main changes grouped by theme (about 5-8 bullets, each with a short why), what you verified, and any questions, for example whether a color is a fixed brand color. Don't restate every checklist item.
- **"Quick look"**: the top 3-5 problems only.

Review template:

```markdown
## ภาพรวม (Overview)
1-2 sentences: the overall verdict and the 3 fixes with the biggest impact.

## ปัญหาที่พบ (ranked by impact)
1. **[Check name] - the problem in a few words** (where on the screen)
   - Why it matters: ...
   - Fix: ... (concrete values, before → after)
2. ...

## ต่อยอด UX (only the upgrades that fit)
- ...

## จุดที่ดีอยู่แล้ว (optional)
- Checks that already pass, briefly.
```

## Implementing the redesign

When there is code, or the user wants a mockup:

- **Keep their stack and content.** Edit the existing HTML/CSS/React/Tailwind in place, and preserve their components, copy (unless you're fixing it on purpose) and assets. Don't rewrite the app.
- **Keep the brand recognizable.** When a brand color fails contrast, adjust its lightness instead of switching to a different hue (for example orange `#FF7A00` → `#C2410C` for white text, 2.6:1 → 5.2:1), and ask whether the exact value is fixed.
- **From scratch**: a single self-contained HTML file with inline CSS is fine for a mockup. Design mobile-first at 390px width, and use CSS variables for colors, spacing, radius and fonts so the system stays consistent.
- **Useful patterns**:
  ```css
  /* 1. icon button that works on any image */
  .icon-btn{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;
    background:rgba(255,255,255,.9);border:1px solid rgba(0,0,0,.06);box-shadow:0 1px 4px rgba(0,0,0,.08)}
  /* upgrade 1: content card overlapping the hero image */
  .sheet{position:relative;margin-top:-24px;border-radius:24px 24px 0 0;background:#fff;
    box-shadow:0 -4px 16px rgba(0,0,0,.05);padding:24px 20px}
  /* upgrade 2: sticky buy bar */
  .buy-bar{position:sticky;bottom:0;display:flex;gap:12px;padding:12px 20px calc(12px + env(safe-area-inset-bottom));
    background:#fff;border-top:1px solid #EEE}
  ```
- **Verify before handing over**: render before and after with `scripts/screenshot.py`, look at both images, check the key color pairs with `scripts/contrast.py`, and fix anything still misaligned. Mention what you verified.

## Bundled files

- `references/worked-example.md`: the full before/after of the strawberry product page, with layout order and sampled colors. Read it when you want a calibrated example of how concrete a fix should be, or when redesigning a similar product/detail page.
- `scripts/contrast.py`: WCAG contrast ratios, for example `python scripts/contrast.py "#FFFFFF" "#00BF1C"` or several `fg/bg` pairs at once.
- `scripts/screenshot.py`: renders an HTML file or URL to a full-page PNG plus a first-screen PNG, and warns when fonts or images fail to load. It needs Python Playwright and Chromium, and tells you what's missing if they aren't there.

Credit: the checklist paraphrases the lessons of UX Peak's product-page redesign video (YouTube channel "uxpeak").
