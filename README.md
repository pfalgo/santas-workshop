# Santa's Naughty or Nice List

Type a child's first name and the elves search Santa's list, then show a kind verdict with three ideas for being kind. Kids can also write a letter to Santa and send it as a picture.

**Try it:** [santasworkshop.fyi](https://santasworkshop.fyi)

| The elves search the list | A Nice verdict | A Naughty verdict |
|---|---|---|
| <img src="docs/images/search.jpg" width="240" alt="The parchment scroll with the name Olivia highlighted and marked Found"> | <img src="docs/images/nice.jpg" width="240" alt="Olivia is on the Nice list, with a gold star, confetti and three kindness ideas"> | <img src="docs/images/naughty.jpg" width="240" alt="Theo has a few naughty marks, with an elf shoveling coal and a kind comeback plan"> |

The letter that **Send to Santa** shares:

<img src="docs/images/letter.jpg" width="400" alt="A letter to Santa on lined paper with a wish list, signed Olivia, with a red wax seal">

## Secret instructions for grown-ups

You can choose the verdict. Before you press **Check the list**, tap one decoration on the tree beside the scroll:

| Tap | Verdict |
|---|---|
| The star at the top | Nice |
| The red ornament | Naughty |
| The candy cane | Borderline |

- The decoration twinkles once, and that's the only sign.
- The last tap counts, and it resets after every search.
- With no tap, the elves decide, and the same name always gets the same answer.
- Verdicts run from November 1 to December 25. The rest of the year Santa is "Still watching" and taps do nothing. To see verdicts anyway, add `#season` to the end of the address.

Every verdict stays kind. Even Naughty comes with a comeback plan, because Santa believes in second chances.

## Privacy

First names only. No accounts or server-side code. Visits are counted with Cloudflare Web Analytics. Wish lists and the mute setting are saved only in your browser, and a letter goes only where you send it.

## Run it locally

You need Node.js. The site is one static page, `site/index.html`, with no build step.

```
npm install
npm run dev
```

Then open http://localhost:8788/#season. To run the tests:

```
npx playwright install chromium
npm test
```

`SPEC.md` describes every behavior.

## Fonts

Nunito (SIL Open Font License) and Mountains of Christmas (Apache License 2.0) are included in `site/fonts` with their licenses.
