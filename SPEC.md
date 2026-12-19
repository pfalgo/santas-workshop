# Santa's Naughty or Nice List: functional spec

A festive one-page toy at **santasworkshop.fyi**. A grown-up types a child's first name, the elves "search" Santa's list, and the page shows a kind verdict with ideas for being kind. It is one static file (`site/index.html`) with no server, no build step and no accounts.

## 1. Privacy (holds in every change)

- First names only. There is no last-name, age, email or photo field.
- Names, wish lists and letters are never sent anywhere unless the visitor sends them. No backend. The only third-party script is Cloudflare Web Analytics, which Cloudflare adds on santasworkshop.fyi to count visits (Patrick's decision, Dec 19, 2026). Never put a name in the address, where analytics would see it. The fonts are served from `site/fonts/`.
- The only things stored are in the visitor's own browser `localStorage`:
  - `santa-wish-lists-v1`: wish lists, keyed by the normalized name (`{ key: { name, items[] } }`, at most 12 items of 60 characters each). Removed entirely when empty.
  - `santa-sound-off`: `"1"` when muted. Nothing else.
- Verdicts, decoration taps and names searched are never stored.
- A visible "Clear saved wish lists" button (tap twice to confirm) removes all wish lists.

## 2. Search

1. Input `#name` (max 40 characters). Leading and trailing dots, commas and spaces are stripped. The display name capitalises the first letter of each word.
2. The lookup key is the normalized name: trimmed, inner spaces collapsed, lower case.
3. Pressing **Check the list** (or Enter):
   - The parchment scroll fills with about 64 names drawn from a built-in list of about 300 first names from many cultures, with the child's name inserted at row 58. A name not on the built-in list is still "found"; no child is ever told they're missing.
   - The scroll speeds up and slows down onto the name (about 5.2 seconds; under 1 second with reduced motion) while the magnifying glass sweeps, the elf hops, a candy-cane progress bar fills, a counter climbs to 1,284,553,021 names, and status lines cycle: Unrolling the big scroll, Asking the elves, Checking it once, Checking it twice, Asking Rudolph to double-check.
   - The found row is highlighted and marked "Found!", then the result appears.
4. Fail-safe: the result must always appear, even if an animation frame or event never fires (a timer finishes the search at duration + 1.5 s; the reveal shows the card even if part of it throws).

## 3. Verdicts (November 1 to December 25)

- Deterministic from the key: 32-bit FNV-1a hash, `h % 100`: below 10 is **Naughty**, below 35 **Borderline**, otherwise **Nice** (about 66 / 25 / 9 percent across the built-in names).
- Each verdict shows: an illustration, "<Name> is on the Nice list" (or the equivalent), the verdict word, a kind note (picked from the hash), three kindness ideas and a Naughty-to-Nice meter whose needle lands in the verdict's band.
- **Nice:** spinning gold star and confetti.
- **Borderline:** tilting hourglass and a needle that wobbles before settling.
- **Naughty:** a smiling elf shoveling coal, scooping three times with a lump flying onto the pile. Coal never has a face or any human features. Tone stays kind: "Santa believes in second chances."

## 4. Hidden parent switch

Before pressing Check, a grown-up can tap a tree decoration (the tree beside the scroll):

| Decoration | Forces |
|---|---|
| Star at the top | Nice |
| Red ornament | Naughty |
| Candy cane | Borderline |

- The last tap before Check wins. The choice resets after every search and is never stored.
- The only cue is a small twinkle on the tapped decoration. Tap areas are about 40 px across on a phone.
- Off season, taps do nothing.

## 5. Seasons (device's local date)

- **November 1 to December 25:** verdicts as above.
- **December 26 to October 31:** the search still runs and finds the name, then shows Santa with binoculars, "Still watching", "Santa hasn't decided yet…" with a countdown in days to November 1, three kindness ideas, no meter and no verdict. The letter to Santa still works.
- Preview: `#offseason` at the end of the address acts as March 1, 2027; `#season` acts as December 10, 2026. Both switch on `hashchange`.

## 6. Kindness ideas

- A bank of 110 concrete ideas covering home, school, friends, neighbours, animals and the planet.
- Every result (all verdicts and off season) shows three picked at random, never repeating within a result. The heading differs by verdict: "Keep the Christmas spirit going", "Three good deeds to tip the scales", "Your comeback plan, one kind act at a time", "Santa loves to see things like".
- Family-neutral wording: never mention siblings, Mom, Dad, parents or grandparents. Say "someone at home", "a grown-up who takes care of you", "someone you love".

## 7. Letter to Santa

- After any result: "What would <Name> love for Christmas?", an input (60 characters) and **Add wish**; wishes show as removable chips and fill a lined letter card ("Dear Santa, My name is…", wish list, "Love, <Name>", a wax seal and "Checked twice and sealed by the North Pole elves"). Off season the letter says "The elves found me on your list, and I'm working hard to be good."
- Wish lists save per name in `localStorage` and reappear when that name is searched again.
- **Send to Santa** opens the phone's share sheet (`navigator.share`) with a picture of the letter (PNG, drawn on the device) that looks like the card on the page; where pictures can't be shared, it sends the letter as text; on success the card flies off and "Sent to the North Pole! The elves will hand it to Santa." shows. A cancelled share says nothing.
- **Copy letter** copies the text (clipboard API, then a textarea fallback). **Email it** is a `mailto:` link with the letter in the body and no address.

## 8. Sound

- On by default; started by the Check press (the user gesture). The bell button at the top right mutes and unmutes; only the mute flag is saved.
- All sounds are synthesized with the Web Audio API (no audio files): sleigh bells with a soft hoof trot through the search; Nice plays the opening phrase of Jingle Bells (traditional, public domain) and a sparkle; Borderline a sliding "hmm" and a playful tag; Naughty a boing and bonk per scoop; off season a soft chime; Send to Santa a whoosh with bells; adding a wish a small ding.
- Moderate volume through a compressor.

## 9. Look and motion

- Night pine-green background, falling snow (canvas), twinkling string lights across the top, a parchment scroll with wooden rollers that unrolls on load, a magnifying glass, a waving elf and a decorated tree in a pot.
- Fonts: Mountains of Christmas (titles) and Nunito (text).
- Works at 360 px wide and up; 44 px touch targets; visible focus; `prefers-reduced-motion` turns animation off and shortens the search.

## 10. Sharing

- Title, description, canonical and Open Graph/Twitter tags for https://santasworkshop.fyi/, a 1200×630 `og.png`, an `apple-touch-icon.png` and an inline star favicon.
- `_headers` sets nosniff, no-referrer and a permissions policy with camera, microphone and location off.

- **Share with other grown-ups** (footer) opens the share sheet with the site picture (`og.png`, where the phone can share pictures), a short message, the labeled site address and a link to `/for-grown-ups`, which redirects to the how-to video on TikTok (set in `site/_redirects`); without a share sheet it copies the same message. Kids may press it, so neither the message nor the page mentions the tree decorations, and no child's name is included. The video itself explains the decorations.

## 11. Hosting

- Cloudflare Pages project `santas-workshop`, output directory `site`. Branch `dev` is the dev preview; `main` is production on santasworkshop.fyi (www redirects to the bare domain).
