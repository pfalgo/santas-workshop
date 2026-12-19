# Santa's Naughty or Nice List: hosting at santasworkshop.fyi on Cloudflare

The site is a static folder, `site/`: `index.html`, `og.png` (sharing picture), `apple-touch-icon.png` and `_headers`.
No build step, no server, and names and wish lists are never sent anywhere. Cloudflare Web Analytics counts visits on the live domain. Sound, the share menu and saved wish lists (browser localStorage) all work.

## 1. Put the domain on Cloudflare

If santasworkshop.fyi was registered with Cloudflare Registrar, it's already there. If it was registered elsewhere,
add it as a site in Cloudflare and switch its nameservers at the registrar to the two Cloudflare gives you, then wait for the zone to show **Active**.

## 2. Create the Pages project

Dashboard: **Workers & Pages** > **Create** > **Pages** > **Upload assets**. Name it `santas-workshop`, upload the `site` folder
and press **Deploy**. Try the `the preview address` address on your phone.

Or from a terminal in this folder:

```
npx wrangler pages project create santas-workshop --production-branch main
npx wrangler pages deploy site --project-name santas-workshop --branch main
```

## 3. Connect santasworkshop.fyi

In the Pages project, open **Custom domains** > **Set up a custom domain**, enter `santasworkshop.fyi` and confirm.
Cloudflare adds the DNS record for the bare domain. Repeat for `www.santasworkshop.fyi` if you want www to work too.

## 4. Send www to the bare domain (optional)

**Rules** > **Redirect Rules** in the santasworkshop.fyi zone > **Create rule** from the "Redirect from WWW to root" template
(301, keep the path). This needs the www custom domain from step 3 so www has a DNS record.

## 5. Check it

- Open https://santasworkshop.fyi on your phone and run a name through.
- Paste the link into a message to see the sharing preview with `og.png`.
- Add `#offseason` to the address to see the "Santa's still watching" screen, or `#season` for verdicts out of season.

## Updating later

Replace files in `site/` and deploy again (new upload in the dashboard, or rerun the deploy command).
