# Worked example: the strawberry product page

This is the case the checklist comes from: UX Peak's redesign of a grocery app's product detail screen for "Organic Strawberries". Use it to calibrate how concrete a finding and a fix should be. Colors were sampled from the video frames, so treat them as approximate (≈).

## Before ("DISASTER_01.png")

From top to bottom:

1. A full-bleed photo with strawberries filling the whole frame and no focal point. Bare back and heart icons sit directly on the photo.
2. The label `FRUITS` in a light, bright green (≈ 2:1 on white, which fails), with cramped letters.
3. The badge `20% OFF DISCOUNT` with a percent icon, in bright coral red (≈ `#FF574C`), in a different font from the rest of the page.
4. The title `Organic Strawberries - 1 kg`, bold but barely larger than the body text, and hard-coding "1 kg".
5. The description: one long, dense paragraph with line-height ≈ 1.1 in near-black (≈ `#303030`).
6. A dark, heavy divider.
7. The rating `★ 4.8 (89 reviews)`, placed *below* the description, far from the title.
8. The features in a 2x2 grid, in ALL CAPS: `FREE DELIVERY`, `FRESH`, `MEXICO`, `ORGANIC`. Each icon has a different color (green, blue, yellow, green) and a different style (filled, outline).
9. Another heavy divider.
10. `Price: $6.2  $7.2` (redundant "Price:" label, and prices without a second decimal), with the stepper `- 1 +` far to the right and no unit.
11. A full-width neon green (≈ `#00BF1C`) `ADD TO CART` button in ALL CAPS. White text on it is ≈ 2.5:1, which fails WCAG AA.

## After ("New version")

From top to bottom:

1. **Hero**: strawberries in a woven basket, isolated on a warm off-white background (≈ `#F5F0F2`). The back and heart icons sit in white circular buttons with a subtle outline.
2. **Content card**: white, with rounded top corners, overlapping the bottom of the image (upgrade 1).
3. **Category and promotion row**: on the left, `FRUITS` in uppercase, letter-spaced, olive-gray (≈ `#6C6F4A`), about 12px. On the right, a `20% off` pill in a muted red (≈ `#DA4239`) with white text. That pair is ≈ 4.4:1, a hair under AA for small text; if you reuse it, darken the red to ≈ `#C4372E` (5.3:1).
4. **Title**: `Organic Strawberries` (no quantity), Lato, about 22px semibold, near-black.
5. **Rating**, directly under the title: `★★★★½ 4.8 (89 reviews)`. The stars are amber (≈ `#F2AE1F`) and the count is gray.
6. **Price**: `$6.20` bold, about 20px, then `$7.20` struck through in gray (≈ `#8B8B8B`), then `per kg`. That gray is only ≈ 3.4:1, so use ≈ `#757575` (4.6:1) if you reuse it.
7. **Description**, rewritten to be shorter and friendlier: "Grown without pesky synthetic pesticides and fertilizers. These fresh strawberries are packed with natural nutrients and a delicious taste." It is gray (≈ `#6C6B6C`, ≈ 5.3:1 on white) with line-height ≈ 1.6.
8. **Feature chips**: `Free delivery · Organic · Fresh · Produced in Mexico`. They use outline icons in one muted olive, sentence case, and a very light chip background. The late-stage version showed them as a single row of 4 icons with labels underneath.
9. **Often bought with**: product cards (Organic Blueberries $7.2/kg, Raspberries $9/kg, Grapes $7/kg, Peaches $7.5/kg, and so on), using the same basket-on-white photo style.
10. **Choose weight** (upgrade 3): four chips, `0.5 kg Snack $3.10`, `1 kg Regular $6.20`, `2 kg Family $12.40`, `3 kg Party $18.60`.
11. **Sticky bottom bar** (upgrade 2): an outlined stepper `- 3 kg +` next to an olive (≈ `#556800`) button reading `Add to cart · $18.60`. The button uses sentence case, and its white text is ≈ 6.2:1.

The video's information flow runs product image → category → promotion → name → rating & reviews → price → description → features → quantity selector → CTA.

## How each check applied here

| # | Check | Before | After |
|---|---|---|---|
| 1 | Icons over image | bare icons on the photo, which vanish on a pineapple image | white circular containers with an outline |
| 2 | Main image | busy full frame (options with hands, a single berry and a pink background were rejected) | basket on a clean off-white background, consistent across the catalog |
| 3 | Alignment | elements slightly left/right of each other | one 24px content edge for everything |
| 4 | Color | neon green, bright coral, a rainbow of icons | softer natural palette: olive CTA, muted red badge, neutral grays |
| 5 | Typography | mixed fonts and styles | one family (Lato), hierarchy through size and weight |
| 6 | Labels/badges | cramped `FRUITS`; `20% OFF DISCOUNT` plus an icon | letter-spaced `FRUITS`; `20% off` pill |
| 7 | Title | bold but barely above the body text | clear size step, balanced weight |
| 8 | Paragraph | tight, dark, wordy | line-height ≈ 1.6, gray, shorter copy |
| 9 | Review placement | rating under the description | rating directly under the title |
| 10 | Feature icons | 4 colors, mixed styles | one outline style, one color, compact |
| 11 | Dividers | dark and heavy | light or removed |
| 12 | Spacing | uneven, some gaps too large | tightened, grouped |
| 13 | Redundant label | `Price:` | removed |
| 14 | Quantity/price | "- 1 kg" in the title, price near the bottom | title = product; `$6.20 per kg` under the rating; unit in the selector |
| 15 | CTA | ALL CAPS neon full-width button, stepper far away | `Add to cart · $18.60` next to the `- 3 kg +` stepper |
