# Bundle Helper Reborn 3.0

A userscript that marks the games you already own, have wishlisted, or have ignored on Steam while you browse bundle and game store sites.

If you buy games outside of Steam, it shows at a glance what you already have, without looking each game up by hand.

## What it shows

**Games**
- **OWNED:** green frame and label
- **WISHLIST:** blue frame and label
- **IGNORED:** gray dashed frame and label

On card-style sites (Humble Bundle, Fanatical, Eneba) the label is a band across the top of the card. The site's own badges, such as Fanatical's IN LIBRARY, stay on top of it. Other sites get the colored outline.

**Packs** (a store's 2-in-1s and collections, sold as one product but made of several Steam games):
- **OWNED 7/7:** green, you own all of it
- **OWNED 3/7:** purple, you own some of it (plus "· WISH 2" when some of the rest are wishlisted)
- **WISHLIST 2/7:** blue dashed, you own none but some are wishlisted
- **IGNORED 7/7:** gray dashed, you've ignored all of it

A game in a pack that can't be found on Steam counts as not owned, and shows as NOT FOUND in the pack's list.

**Steam button:** every recognized game gets a small Steam button. Clicking it opens the game's Steam page in a background tab. On a pack, it opens a list of the games inside, each with its state; clicking one opens it in a background tab.

The meaning never relies on color alone: every state has a text label, ignored items are dashed, and packs show counts.

## Install

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Open [`bundle-helper-reborn.user.js`](https://raw.githubusercontent.com/SentaiBrad/Bundle-Helper-Reborn-3.0/main/bundle-helper-reborn.user.js) and confirm the install.
3. Sign in at [store.steampowered.com](https://store.steampowered.com) in the same browser.
4. Open a supported site.

Updates are picked up automatically from this repository.

**Coming from "Bundle Helper Reborn 2.0 - Extended" (the Gist version)?** Install 3.0 from the link above, then remove the old script. The two are separate scripts in your userscript manager.

## Supported sites

| Site | How games are recognized | Status |
|---|---|---|
| Humble Bundle | Game title, looked up on Steam | Working on bundle pages, the store, its search lists and game pages, and the Humble Choice member page (this month's games) |
| Fanatical | Fanatical's own product data, which includes Steam IDs, on bundle, pick-and-mix and game pages; game title, looked up on Steam, on the deals page, home page and store listings, with the product's own data when the title isn't enough | Working |
| Eneba | Game title, looked up on Steam (keys for any launcher or console, checked against your Steam library) | Working on store listings; product pages not yet checked |
| Green Man Gaming | Game title, looked up on Steam | Working on the store (home page, listings, game pages) and bundle pages (`greenmangamingbundles.com`, listed at `greenmangaming.com/bundles`) |
| AllKeyShop | Game title, looked up on Steam | Working on the catalogue and game pages |
| gg.deals, IsThereAnyDeal | Game title, looked up on Steam; on game pages, the Steam ID from the page's Steam reviews link | Off by default, since both mark your library themselves; switch each on in Settings ("Sites with their own library marking"). Working on deal lists and game pages |
| Kinguin, Gamivo, Difmark, GameSeal, GameBoost | Game title, looked up on Steam (keys for any launcher or console, checked against your Steam library) | Working on home pages, store listings and product pages |
| Digiphile | Digiphile's own data, which includes Steam IDs | Working on collection pages |
| itch.io | Game title, looked up on Steam | Working on browse, sale and creator pages (`name.itch.io`) and game pages |
| IndieGala | Steam IDs on the page | Working on store tiles, game pages and bundle pages |
| SGTools | Steam links on the game cards | Working on "Last bundled" and "Last free" |
| SteamGround | Steam links on the page | Working on game pages; the home page's game list isn't marked |
| SteamDB | Steam links on the page | Working on the sales page; other pages not yet checked |
| SteamGifts | Steam links, images or IDs on the page | Carried over from 2.x, not yet checked in 3.0 (its bot check stopped testing) |
| HRK Game | Game title, looked up on Steam (keys for any launcher or console, checked against your Steam library) | Working on product pages and their recommended and other-edition cards; store listings not yet checked |
| Tiltify | Steam links on the game cards | Working on Jingle Jam's games collection (`jinglejam.tiltify.com`); loads on every Tiltify subdomain, other pages not yet checked |
| G2A | Game title, looked up on Steam (Steam keys and gifts) | Working on listings, the home page and the cart; product pages and key pages not yet handled |
| YuPlay | Game title, looked up on Steam | Working on the home page, store listings and product pages |
| SteamPeek | Steam IDs on the page | Working on its similar-game lists, and on the SteamPeek box [Augmented Steam](https://augmentedsteam.com/) adds to Steam's game pages (there the script only marks that box, with no panel) |

**Bundle pages are sorted for you:** on Fanatical's bundle and pick-and-mix pages, Humble bundles, IndieGala bundles, Digiphile collections, Green Man Gaming bundles and Tiltify's games collections, wishlisted games come first and owned ones last, each tier on its own. Store listings and search results keep the site's order.

**Lists of bundles show what you own of each:** on Fanatical's and Humble's bundle lists, each bundle's card shows how many of its games you own ("OWNED 11/27 · WISH 3", or a grey "OWNED 0/25"), and its Steam button lists the games.

## The corner panel

A small panel in the bottom corner shows when your Steam data was last fetched, how many apps you own, have wishlisted and ignored, and what was marked on the current page.

- **Cards to show:** a filter for listing cards: all, hide owned, or wishlist only. Games on your order and key pages are never hidden.
- **Hide out-of-region keys** (Gamivo, Kinguin, Eneba, GameSeal, Difmark and HRK only): hides keys tagged OUT OF REGION, whose title names regions that all leave out your country (Settings, or from Steam). Only clear cases are tagged; Global, ROW, border cases and titles without a region never are.
- **refresh:** fetch your Steam data again.
- **Retry misses:** forget titles that weren't found and look them up again.
- **[−]:** minimize the panel to a small bar; click the bar or its ^ button to open it again. The bar's **Hide owned** button switches hiding owned games on and off (green while on) without opening the panel.
- **Settings (gear):** three tabs (Display, Stores, Steam) with folding sections, scrolling inside the panel if the window is short: panel size and corner, labels on cards, more for the filter (a switch to also hide ignored games, and an optional "N hidden" count), your region, currency and US state for stores (from Steam by default; the state from Settings, or from an optional IP lookup), Steam links in a background tab, how many Steam requests run at once (1, 4 or 8), whether to mark games on gg.deals and IsThereAnyDeal (both off by default), the Steam key redeemer (on by default; see below), the optional Steam Web API key, and buttons to refresh, export or clear saved data. **Export Steam data** saves your lists and saved lookups as a JSON file in your downloads (never the API key, settings or region).
- **Debug (bug):** what the script did on this page: an overview, every item it looked at and the result, and its log. **Copy all** copies the report for a bug report. **Report a problem** copies it too and opens a new GitHub issue with the report filled in; it reaches GitHub only through that page, which you open, and is posted only if you submit it. The report never includes anything that identifies you.
- **Something went wrong:** if the script hits an error, the panel says so in red, with links to the details and to Report a problem, and the minimized bar shows a count. The site itself keeps working.

## Steam key redeemer

On unless you switch it off (Settings → Stores → Steam key redeemer). On Fanatical's order pages, Humble's library pages (a game or bundle under Library), and wherever another supported store shows a revealed Steam key (Kinguin's checkout and its "View your product" window, the other key shops' key pages):

- **Redeem**, by each revealed Steam key, sends that key to Steam's own activation, signed in as you at `store.steampowered.com` in this browser, and shows Steam's answer by the key: redeemed (with the game's name), already on your account, invalid, already used on another account, not available in your region, or needs the base game.
- **Copy**, next to Redeem, copies the game's name and the key to the clipboard, on two lines (the name, then the key).
- **Redeem all revealed keys**, at the top when the page has two or more, asks once, then redeems them one at a time.
- Keys you haven't revealed are left alone (revealing a key can't be undone), and GOG and other non-Steam keys get no button.
- The store's own "Redeem on Steam" link for a key that has Redeem is hidden, so there's one way to redeem it; switching the redeemer off brings it back.
- Steam allows about 10 failed tries an hour, then refuses every key for about an hour. When that happens, redeeming stops and the buttons wait the hour out instead of asking Steam again.

**Do you already own it?** On Fanatical's order pages and Product Library, Steam games are marked on their cover (owned, wishlisted, ignored) before you redeem or even reveal the key; a cover with only the Steam button is a game you don't own. On Humble's Library list and its library items, each Steam game gets a badge under its name: OWNED, WISHLIST, IGNORED or NOT OWNED; so does each revealed Steam key's game on the other stores. A key there is only used when its product says Steam, so console and other launchers' keys are never sent to Steam. This looks up the game, never the key, so it doesn't count toward Steam's limit.

More stores will follow.

## Privacy

Everything stays in your browser, in your userscript manager's storage. Nothing is sent to anyone else, except the one optional IP lookup below, which is off unless you switch it on.

- **Steam library:** your owned, wishlisted and ignored lists are read from `store.steampowered.com` while you're signed in, and saved for up to 24 hours. If you're signed out, the saved lists are kept and the panel asks you to sign in.
- **Title lookups:** game titles are searched on Steam's store search, and Steam's public app and package details are read to find packages and to check IDs a store gives. Results are saved: found titles for 30 days, not-found titles for 1 day.
- **Fanatical:** the script reads the product data Fanatical's own pages load. It requests data from Fanatical itself only when it needs the games inside a product, when a listed product's name isn't enough to find it on Steam, or when the page loaded its data before the script started. Results are saved for 30 days (a pack with a game that wasn't found, for 1 day).
- **Region and currency:** "From Steam" reads your Steam account's country and its currency from `store.steampowered.com` every 30 days; only the two codes are saved ("US", "USD"). Stores are switched with their own settings (a page address, a form, a cookie), the same as using their switch yourself.
- **State (optional IP lookup):** only if you switch on "Look up my state from my IP", the script asks GeoJS (`get.geojs.io`, open source, no account) over HTTPS, without cookies, at most once every 30 days. GeoJS sees your IP address, as any website does; only the state is saved, never the IP. A state you pick in Settings needs no lookup. Debug reports only say whether a state is set.
- **Steam key redeemer (optional):** keys go only to Steam (`store.steampowered.com`), and only when you press Redeem or Redeem all. They're never saved; the debug log shows only a key's last 5 characters.
- **No API key is needed.** If you enter an optional Steam Web API key, it's stored only in your userscript manager and never logged or shown in the debug report.

## Contributing

Fixes and new sites are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## History and credits

Bundle Helper Reborn 3.0 is the latest step in a line of forks:

1. [Bundle Helper](https://greasyfork.org/en/scripts/16105-bundle-helper) v1.09 by 7-elephant
2. [Bundle Helper Reborn](https://gist.github.com/denilsonsa/618ca8a9d04d574a162b10cbd3fce20f) by Denilson Sá Maia: a v2.0 rewrite
3. [Bundle Helper Reborn 2.0 - Extended](https://gist.github.com/SentaiBrad/076c6966ddfe4c328e90ccc8396720f7) by SentaiBrad: added Humble Bundle, itch.io, SteamDB, Tiltify, HRK Game, GameSeal and G2A
4. Bundle Helper Reborn 3.0 by SentaiBrad: moved to a full repository so changes can be contributed back

Other forks of the 2.0 Extended script exist, such as [Bundle Dude](https://gist.github.com/DickHorner/cc55aa516c389b11b93661a49f9e658a) by J Luetkens (DickHorner). See [CHANGELOG.md](CHANGELOG.md) for history.

## License

[GPL-3.0-only](LICENSE)

- Copyright 2016-2019, 7-elephant
- Copyright 2023, Denilson Sá Maia
- Copyright 2026, SentaiBrad
