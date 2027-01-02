# Changelog

## 3.0.130

- **Augmented Steam's SteamPeek list is marked on Steam's game pages.** Augmented Steam adds a SteamPeek box to "More like this" on each game's page; its games are now marked owned, wishlisted or ignored, with a Steam button, from the Steam ID in each link. On Steam's own pages the script loads only this: no panel, no other marking, no region or key lookups, and nothing is hidden by the filter.

## 3.0.129

- **SteamPeek (steampeek.hu) is supported.** Its similar-game lists are marked: the game asked about and every similar game (ads among them), each by the Steam ID SteamPeek gives it, so there are no name lookups. The frame, label and Steam button go on each game's screenshot.

## 3.0.128

- **Fanatical pick-and-mix: a game's details open under it again.** Since the sorting (3.0.118), clicking a game opened Fanatical's details box at the top of the list and scrolled the page up to it. The box now takes the clicked game's place in the sort and the full width, so it opens right under that game.

## 3.0.127

- **One way to redeem each key.** When a key gets Redeem, the store's own "Redeem on Steam" link for it (Fanatical's, YuPlay's) is hidden, so the page doesn't offer two. Switching the redeemer off in Settings brings the store's links back. Humble's own redeem button is left alone: it's Humble's, not a link to Steam.

## 3.0.126

- **YuPlay: Redeem and Copy get their own line.** YuPlay shows the key and its "Redeem on Steam" link side by side, and the buttons were put between the two, squeezed in beside the key; after redeeming, the longer answer pushed YuPlay's link aside. When a key's box sits in a row like that, the buttons now go below the whole row.

## 3.0.125

- **Redeem and Copy on YuPlay's orders.** The key finder looked for the game's name in a heading, and YuPlay's order page has none ("Discounty", "Activation code:", the key, "Redeem on Steam"). A key next to a link to Steam's activation page is now found too: that link makes it certain it's a Steam key, and the product's largest text is its name. Redeem sends the key to Steam's own activation, never through YuPlay's button.

## 3.0.124

- **YuPlay: the label is readable.** YuPlay's "Save up to 48%" badge sits in the picture's top-right corner, over the band's label ("WISHLIST", "OWNED"). On YuPlay the label now sits at the band's left end; the badge stays on top.

## 3.0.123

- **YuPlay (yuplay.com) is supported.** The panel and the debug report run there, and the home page, store listings and product pages are marked: each product card by its name (YuPlay shows no Steam IDs), and a product page's own game on its cover. "+ Pre-Order Bonus" after a name is left out of the lookup, so it isn't counted as a second game.

## 3.0.122

- **Less work on every page scan; nothing you can see changes.** One page watcher per page now serves all of a site's scans (Fanatical had six, each reading every change the page made). Fanatical's scan reads its cover pictures once instead of four times. Key-shop card loops ask the page for their cards once instead of twice. Bundle sorting reads each list's layout once instead of per card. The Green Man Gaming store no longer re-reads the same links' addresses while finding its cards. The key finder skips short text without trimming it.
- **Repeated code merged into shared helpers:** reading Steam's JSON answers (7 copies), Fanatical's data requests (3), the key-shop card loop (10 sites), Humble's card marking, Steam IDs in links, sort order, background-tab links and title comparison keys.

## 3.0.121

- **Humble's bundle lists say they're checking.** A first visit looks up every game of every bundle on Steam (about 250 lookups on `/games`), which takes about a minute, and the cards showed nothing until then. Each bundle now shows a grey CHECKING band until its count is ready. Its games are looked up together instead of one after another, so the counts come in sooner. Later visits use the saved results.
- **Coupons aren't counted as games.** Humble puts discount coupons in some bundles ("… - 20% Off Coupon"); they made a bundle look bigger and less owned than it is ("Shoot for Team Rubicon": 21 items, 11 games).

## 3.0.120

- **Lists of bundles show how many of each bundle's games you own.** On Fanatical's bundle lists (`/bundle/games`, `/bundle/all`, …) and Humble's (`/bundles`, `/games`, `/software`), each bundle's card gets the pack band: "OWNED 11/27 · WISH 3", and a grey "OWNED 0/25" when you own none of them. Its Steam button lists the games. Each game counts once, even when a bundle has it in several tiers. Fanatical's lists didn't mark bundles at all (the script took "games" in the address for a bundle's name), and pick-and-mix bundles are counted too. Humble's list shows no games, so each bundle's page is read once and its games looked up like on that page; the result is saved like any lookup. Mystery and book bundles are left alone.
- **Humble's bundle lists:** bundle names are no longer looked up as if they were games.

## 3.0.119

- **Bundle pages sort your games too.** As on Fanatical's pick-and-mix, wishlisted games go first and owned ones last, now on Fanatical's bundle pages, Humble bundles, IndieGala bundles, Digiphile collections, Green Man Gaming bundles and Tiltify's games collections (Jingle Jam). Each tier is sorted on its own, so tiers stay together. Only the order on screen changes; nothing is moved in the page. Store listings, search results and carousels keep the site's order.

## 3.0.118

- **Fanatical pick-and-mix pages sort your games.** Wishlisted games go to the top, owned ones to the bottom, and the rest stay between them in Fanatical's order. It happens as the page loads; a game marked a moment later moves when its marking arrives. Only the layout changes (Fanatical's rows of cards become one flowing grid), so Add and the rest of the page work as before.

## 3.0.117

- **Redeem and Copy on Kinguin, and on the other stores' key pages.** A revealed Steam key on any supported site without a key rule of its own (Kinguin's checkout and "View your product" window, and the other key shops') now gets Redeem and Copy under it, Redeem all with two keys or more, and an OWNED / WISHLIST / IGNORED / NOT OWNED badge by the game's name. A key is only used when its product says Steam ("Platform: Steam", "… PC Steam CD Key"), so console and other launchers' keys are never sent to Steam. Fanatical and Humble keep their own rules.

## 3.0.116

- **G2A is marked.** The old rule looked for Steam links G2A doesn't have, so nothing was marked. Listings, the home page's rows and the cart now mark each Steam key and gift by its name (G2A names every product's picture "… PC Steam Key GLOBAL"), with the Steam button bottom-right of the picture. Steam accounts, other launchers, random keys ("Grand Random 1 Key", "Random ELITE 5 Keys") and non-games are left alone. G2A is also one of the shops that tag OUT OF REGION keys and can hide them. Product pages and G2A's key pages aren't handled yet.
- **Random keys counted at the end** ("… Random … 5 Keys") are no longer looked up as games, on every key shop.

## 3.0.115

- **More games found on key pages.** On order and library pages (Fanatical, Humble), a game is one you bought, so a near name is now accepted when the exact one isn't on Steam: Humble's "Like a Dragon: Pirate in Hawaii" is Steam's "Like a Dragon: Pirate Yakuza in Hawaii", "The Bad Seed DLC" is "Dead Cells: The Bad Seed". Steam's title must hold all the name's words in order with at most two more, and only one title may fit that well. Listings still need the exact name.
- **Names Steam's quick search misses.** When it finds nothing or only one result, Steam's full search is asked too: "Pocket Mirror ~ GoldenerTraum" (nothing quickly) is found, and "Sonic Origins Plus" (only the expansion's DLC quickly) is found as Steam's Sonic Origins Plus package.
- **Editions are OWNED when you own the game and all its DLC.** "Teenage Mutant Ninja Turtles: Shredder's Revenge - Ultimate Edition" showed PARTLY OWNED when you owned everything in it, because a key's package isn't the one Steam's store sells. An edition now checks its game's DLC too. Editions saved before this are looked up once more.

## 3.0.114

- **Humble's Library list shows what you own.** Each Steam game in the list at `/home/library` gets the same badge as on its own page: OWNED, WISHLIST, IGNORED or NOT OWNED, with the Steam button. "(Steam)" and regions at the end of a name are left out of the lookup, and a row Humble reuses for another game (searching, sorting, the tabs) gets its badge made again.

## 3.0.113

- **OUT OF REGION on key shops.** On Gamivo, Kinguin, Eneba, GameSeal, Difmark and HRK, a key whose title names regions that all leave out your country ("… EU", "… LATAM", "… RU/CIS", "… ASIA") gets a red OUT OF REGION tag on its picture; hover it to see the region and your country. Your country is the one in Settings, or Steam's. Only clear cases are tagged: Global, ROW (shops mean different things by it), border cases (EU for the UK or Switzerland, NA for Mexico) and titles without a region never are, and "EU (without RU/CIS)" counts as EU.
- **Hide out-of-region keys**, a new switch on the panel's front, only on those shops: hides the tagged keys. A game page's own game is tagged but never hidden.

## 3.0.112

- **Gamivo's SMART page is marked.** Its daily and monthly SMART deals are banner tiles, not the usual product tiles, so none were looked up. They're now marked on their picture, with the Steam button top-right (clear of "Buy now"). Their titles end with languages and a region ("Baldur's Gate 3 EN EU", "… EN/DE/FR/RU/ZH/ES Global"), which are left out of the lookup.

## 3.0.111

- **Humble's library items work again.** Humble moved them from `/home/library/content/<id>` to `/home/library/<id>`, so Redeem and Copy were gone. Both addresses work now.
- **Do you own it, on Humble's library items.** Each Steam game gets a badge under its name: OWNED, WISHLIST, IGNORED or NOT OWNED, with the Steam button, revealed or not. It looks up the game, never the key. Regions in the name ("Star Trucker (ROW)") are left out of the lookup.
- **A row without buttons no longer takes its neighbour's key.** A game whose key was used elsewhere has no buttons left, and the search for its row could reach a box holding other games' keys.

## 3.0.110

- **Fanatical's paging works with the filter.** Changing pages on a Fanatical listing (its page buttons, sorting, filters) keeps the same card boxes and only swaps the games in them, so cards could keep the last game's marking, Steam button and hiding: games went missing on later pages. A card that now shows another game is checked again, and an answer still on its way for the old game is dropped.
- **Page fill starts again on every page.** It only watched for a page change after it had added cards, so after going to page 4 or 5 it often added nothing. It now notices every page change.

## 3.0.109

- **"Wishlist only" on Fanatical listings no longer leaves stray cards.** Whole bundles on a listing (an anthology, a game with its DLC) were never checked, so the filter left them up while hiding everything else; after the next pages were added, the page was a few random bundles. They're now checked by the games inside them, like packs (OWNED 2/4, WISHLIST 1/3), and filtered like any card.
- **Cards marked from Fanatical's own Steam IDs are filtered too.** The filter looked at them before they had their frame, didn't count them as cards, and never looked again, so owned games could stay up with "Wishlist only" or "Hide owned" on.
- **A Fanatical bundle that lists itself among its games no longer stops its lookup.** The Van Helsing Anthology does, and its lookup waited on itself.

## 3.0.108

- **Hide owned on the minimized bar.** A Hide owned button on the bar switches hiding owned games on and off with one click, without opening the panel; it's green while on.

## 3.0.107

- **The Steam key redeemer is on by default.** It comes on once for everyone, also where "off" was saved before; switch it off in Settings → Stores → Steam key redeemer. Nothing is sent to Steam until you press Redeem or Redeem all.
- **See whether you own a game before redeeming its key, starting with Fanatical.** Steam games on order pages and in the Product Library get the usual frame, label and Steam button on their cover, revealed or not. No key is used for this, so it doesn't count toward Steam's limit on failed tries. The filter never hides them.
- **The filter is on the front of the panel.** "Cards to show" (All, Hide owned, Wishlist only) moved from Settings to the panel's main view.
- **Settings changed in one tab no longer get undone by another.** Changing a setting saved a tab's whole copy of the settings, so a tab opened earlier could put back old values.

## 3.0.106

- **Tiltify works on all its subdomains, Jingle Jam included.** The script only loaded on `tiltify.com` itself, so it never ran on event pages such as `jinglejam.tiltify.com`. It now loads on every Tiltify address, and game cards that link to Steam are marked on their picture, with the Steam ID from the link.

## 3.0.105

- **Copy button by each revealed Steam key** (with the Steam key redeemer on, on Fanatical and Humble). It copies the game's name as the store shows it and the key, on two lines:

  ```
  Some Game
  AAAAA-BBBBB-CCCCC
  ```
- **"Already on your Steam account" in orange**, apart from a key just redeemed (green).

## 3.0.104

- **Steam key redeemer on Humble.** With the redeemer on, Humble's library pages (a game or bundle under Library) get a Redeem button under each revealed Steam key, on the right under the key. Keys not revealed yet are left alone.
- **Redeem all only with two keys or more.** A page with one revealed key gets just its own Redeem button.

## 3.0.103

- **Redeem buttons for keys revealed while the page is open.** A key revealed on a Fanatical order (an unpacked mystery bundle's games, for example) could get no Redeem button: its box shows before the key is filled in, and the filling-in isn't a change the page watcher sees. The key is now read from Fanatical's "Redeem on Steam" link, and a revealed box still without its key is checked again every second for up to a minute.

## 3.0.102

- **Steam key redeemer, starting with Fanatical** (Settings → Stores → Steam key redeemer, off unless switched on). On Fanatical's order pages, a Redeem button by each revealed Steam key and a Redeem all button on the order send keys straight to Steam's activation, signed in as you, one at a time, with Steam's answer by each key (redeemed, already owned, invalid, used on another account, region locked, needs the base game). Keys not revealed yet are left alone, and GOG and other non-Steam keys get no button. When Steam says there have been too many tries, redeeming stops and the buttons wait out the hour. Keys are never saved; the debug log shows only their last 5 characters.

## 3.0.101

- **HRK marks games again.** Its rule looked for Steam links, which HRK doesn't have, so nothing showed. Product pages now mark their game on the sidebar cover, and the recommended and other-edition cards are marked too, all looked up on Steam by name (platform, region and launcher taken off: "… Nintendo Switch 2", "… EUROPE", "… ROCKSTAR").

## 3.0.100

- **The script runs only in the page itself, never inside a site's frames** (@noframes). A site's own frames, such as the purchase box on Kinguin's product pages, got a second Bundle Helper panel and their own lookups and marking.

## 3.0.99

- **Game pages marked on every store.** A game's own page now marks the game on its cover (frame, label, Steam button), as Fanatical, Eneba, GameBoost, IndieGala and Green Man Gaming already did, on AllKeyShop, Difmark, GameSeal, Gamivo, Kinguin, gg.deals, IsThereAnyDeal, itch.io and Humble's store. gg.deals and IsThereAnyDeal pages use the game's Steam ID from their Steam reviews link, so nothing needs looking up.
- **The cover you can see.** Where a page has several copies of the cover (one for phones, a gallery's off-screen slides, a fade-in copy under the gallery), the one shown on top is marked; in a slide gallery the gallery's window is marked, so the marking stays put as slides change.
- **Marking put back when a site redraws the cover.** Kinguin's gallery redraws itself and dropped the frame, label and Steam button; a cover that loses them is marked again, from the saved lookup. The page watcher now notices marking being taken away, so this happens straight away.
- **The frame and label show over pictures on a raised layer.** A cover whose picture sits on its own layer (IsThereAnyDeal's box art) had the frame and label drawn under it; they now go on the picture's layer, after it.
- **Kinguin "Rockstar Digital Download" keys** are recognized ("Red Dead Redemption 2 PC Rockstar Digital Download CD Key" is Red Dead Redemption 2), on product pages and listing cards.
- **Humble's store pages** are marked once the page has finished loading. Marking earlier made Humble's page throw its first draw away and draw again (React error #418).

## 3.0.98

- **Every site's features, listed in the debug report.** Each site now declares which of the common features it has: game lists, game pages, bundle pages, page fill, and region and currency. The debug report's new Baseline section shows each one as yes (with what was found on this page), MISSING, not needed, or not known yet, so a missing feature shows up as missing instead of a page that does nothing. Nothing is marked differently yet; this is the list the missing features will be added from.

## 3.0.97

- **Green Man Gaming game pages are marked where you can see them.** The page has two copies of the cover, one for phones and one for wider screens, and only the phone copy (hidden on a computer) was marked. Both are marked now.
- **Green Man Gaming's edition switcher is left alone.** The "Deluxe Edition" button on a game page was looked up on Steam as a game called "Deluxe Edition".

## 3.0.96

- **Also hide ignored.** A new switch in Settings, Display, Filter hides cards for games you've ignored on Steam, together with All or Hide owned (Wishlist only already hides them). Off by default. The panel's hidden count names it ("12 hidden (owned, ignored)"), and the debug report gives "ignored (Also hide ignored)" as the reason.

## 3.0.95

- **The filter no longer breaks carousels.** Hiding a card inside a carousel (Green Man Gaming's sliders, and the Owl, Swiper, Slick, Splide, Glide, Bootstrap, Embla and Keen carousels other sites use) left blank slides and an empty banner. The filter now leaves cards in a carousel alone. Cards in grids and lists are still hidden as before.
- **Settings don't jump around.** The settings area keeps one height on every tab, so switching tabs or folding a section no longer moves the tabs and headings. Every section starts open; only sections you fold stay folded.
- **The debug report shows what the filter did.** The overview gives the filter setting and how many items were hidden, left alone in a carousel or shown. The Items tab (and Copy all) lists each item with what the filter did, why (for example "not owned, not wishlisted (Wishlist only)"), and which element was hidden or faded.

## 3.0.94

- **Settings fit on screen.** Settings are split into three tabs: **Display** (panel, marking, filter, links), **Stores** (region and currency, sites with their own marking) and **Steam** (requests, API key, saved data). Each section folds; click its heading. Folded sections are remembered, and the API key section starts folded. The panel is never taller than the window, and the settings scroll inside it at any panel size. The "Settings" link shown on gg.deals and IsThereAnyDeal opens straight to their switches.

## 3.0.93

- **Green Man Gaming top-ten lists marked by row.** Each row in the Bestsellers and Most Wishlisted lists now gets a thin frame around the whole row, instead of a thick frame on its small thumbnail. The thumbnail keeps a smaller label and the Steam button.

## 3.0.92

- **Export Steam data** (Settings › Saved data): saves your owned, wishlisted and ignored lists and the saved title lookups as a JSON file in your downloads, for testing the script offline. The file never includes the API key, your settings or your region. It's made in your browser and goes nowhere else.

## 3.0.91

- **Green Man Gaming top-ten lists fixed.** In the Bestsellers and Most Wishlisted lists, the frame, label and Steam button covered each whole row, hiding the game's name and price. They now go on the row's thumbnail only, and the Steam button keeps its normal size there (the lists' own link style stretched it into a bar).

## 3.0.90

- **Green Man Gaming store supported** (www.greenmangaming.com). Games are marked on the home page's carousels, blocks and top-ten lists, on listing pages such as Hot Deals, and on a game's own page (on its cover). There are no Steam IDs on the page, so games are matched by name. GMG bundle pages (still on greenmangamingbundles.com, listed at greenmangaming.com/bundles/) keep working as before.

## 3.0.89

- **AStats dropped.** The site (astats.astats.nl) no longer answers; its handler and address are removed.

## 3.0.88

- **Game pages are marked like cards.** On IndieGala, Eneba, GameBoost and Fanatical, a game's own page no longer outlines its title (or, on Fanatical, the whole header with the price and buttons). The frame, label and Steam button now go on the game's cover picture or main media, the same look as on every card. The filter never hides a game page's own game.
- **The Steam button is easy to see on any picture**: Steam's dark icon now has a light edge and a shadow, and it's drawn as a picture so color add-ons such as Dark Reader no longer turn it pale.
- **Region fixes:**
  - AllKeyShop is switched to your currency every time you land on another currency's page, not only once per tab.
  - A failed state lookup is no longer saved for 30 days; it's tried again on a later page (once per tab).
  - **The state lookup uses GeoJS** (`get.geojs.io`, open source, no account) instead of ipapi.co, which now blocks scripts with a "Just a moment" check, so the lookup never worked. Same rules: off unless you switch it on, HTTPS, no cookies, at most once every 30 days, only the state kept. Switching it on looks the state up on the next page.

## 3.0.87

Found by running the script's matching on about 3,200 real titles from Kinguin, GameSeal and Eneba against a real Steam library of 7,678 games, and checking every miss that had a similar owned name:

- **Names with the same words in another order, or with an extra "A" or "The", or numbers as words, are matched**: "Kingdom Hearts 1.5 + 2.5 HD ReMIX" is Steam's "KINGDOM HEARTS -HD 1.5+2.5 ReMIX-", "Total War Saga: TROY" is "A Total War Saga: TROY", "Grand Theft Auto IV Complete Edition" is "…: The Complete Edition", "The Walking Dead Season 2" is "…: Season Two". This step runs after every stricter one and needs exactly one result; it made no wrong match on the 3,200 titles.
- **Two names for one game** ("Resident Evil Village / Resident Evil 8") are tried one at a time.
- **Keys for other launchers on Eneba are looked up again**: "PC/XBOX LIVE", "Xbox One", "Xbox Series X|S", "Windows Store" and "Official website" keys, and a plain "Key" after the platform in brackets ("Grand Theft Auto V (Xbox One & Xbox Series X|S) Key"), were thrown out as not games.
- **Games with "Mystery" or "Random" in their name are no longer taken for mystery keys** ("Moon Mystery", "Lost In Random", "Trine 4: … Melody of Mystery"). Mystery products are recognized by their shape: a quantity ("3 x …"), a tier ("Deluxe Mystery"), "… or Mystery", or "Mystery Key/Box/Bundle".

## 3.0.86

- **New site: GameBoost** (gameboost.com). Its key listings get the frame, label and Steam button on each card's cover, like the other key shops, and a game page's title is marked with the Steam button after it. No Steam IDs on its pages, so games are matched by name (each card's cover names the game alone). The filter works there; filling a filtered page from the next pages doesn't (GameBoost refuses frames and draws its cards in the browser).

## 3.0.85

- **More names found on Steam, on every site matched by name.** From misses on Fanatical, Humble and Kinguin:
  - "GOTY" and "Game of the Year" count as the same: "Tomb Raider GOTY Edition" is Steam's "Tomb Raider Game of the Year".
  - When the full name finds nothing, the shorter search (the name before ":" or without its edition) is checked for the game itself, not only for its packages. Edition words are never left out there, so an edition isn't taken for the plain game.
  - Brackets are left out on both sides: "Cursed Castilla" is Steam's "Cursed Castilla (Maldita Castilla EX)".
  - "SE" counts as an edition ending in the last-resort match: "Death Ray Manta" is Steam's "Death Ray Manta SE".
  - A trailing "Remake" is tried without, like a year already is: "Dead Space Remake" is Steam's "Dead Space".
  - "X and Y Bundle" (or "X & Y Pack") is split into its games like "X + Y"; "and" and "&" only split names ending in "Bundle" or "Pack", so "Dungeons & Dragons" stays whole.
  - Key shops: "PRE-ORDER" is left out of names ("… Commander Edition PRE-ORDER LATAM PC Steam CD Key").

## 3.0.84

- **Fanatical listings use Fanatical's own Steam IDs when the name isn't enough.** On the deals page, store listings and carousels, a card whose name finds nothing on Steam, or only a guessed edition, is now checked against its own product data (the same data its game page uses, which has the exact Steam ID). "XCOM® 2 Collection", "Mafia: Trilogy" and "Tomb Raider GOTY Edition" are marked now. Only those cards cost a request to Fanatical, saved for 30 days; the rest are still matched by name.
  - Fanatical often gives an edition its game's own ID ("Borderlands 4 Super Deluxe Edition"), so a product named "… Edition" (not "Standard Edition") with a game ID is marked as an edition: partly owned when you own the game.
- **Edition names match Steam's better, on every site matched by name.** "Super" counts as an edition word ("Super Deluxe Edition"), and "Digital" is left out when comparing editions, so "STARFIELD - Premium Edition" finds Steam's "Starfield Digital Premium Edition".
- Saved name lookups are cleared once, so these are looked up again.

## 3.0.83

- **New: your region and currency on stores.** Settings has a new group, "Region and currency". Stores that show another currency are switched to yours once per tab, the way their own switch would: AllKeyShop (its USD pages), GameSeal (its country and currency form) and Gamivo (its currency cookie). On by default ("Pick my region and currency on stores").
  - **Country** and **Currency**: "From Steam" (the default) reads your Steam account's country and currency every 30 days, from Steam pages the script already uses. United States and USD when Steam can't tell. A choice made here always wins.
  - **State**: for stores that ask your US state to work out sales tax. Pick it here, or switch on **"Look up my state from my IP"** (off by default): it asks ipapi.co over HTTPS, without cookies, at most once every 30 days, and keeps only the state, never the IP. Nothing is sent while it's off. Debug reports only say whether a state is set.
  - Only the codes are saved ("US", "USD", a state), never your Steam account or IP.
- **AllKeyShop's USD pages are marked.** Its card links carry the currency's part of the address there ("/blog/en-us/…"), which the script didn't recognise.

## 3.0.82

- **DailyIndieGame dropped.** The script no longer runs there; its handler and address are removed.
- The README's site table lists what was checked on 2026-11-28.

## 3.0.81

- **SGTools is marked again.** SGTools was redesigned: its "Last bundled" and "Last free" pages now show game cards instead of tables, so nothing was marked. The cards get the frame, label and Steam button on their cover, like the key shops' cards, from the Steam ID in each card's link. The old table and deals rules are gone, since no SGTools page has those any more.

## 3.0.80

- **IndieGala's store and game pages are marked again.** IndieGala changed both: store tiles no longer sit in the box the script looked in, and game pages no longer have the old product box. Store tiles are found by themselves now (the Steam ID is still in their add-to-cart button), and a game page's title is marked from the Steam ID in the page's address, with the Steam button after it.
- IndieGala's editions ("…_deluxe" in the ID) are partly owned when you own the game, like editions elsewhere; region versions ("…_us") are the game itself.
- Site handlers can now give the shared marking code a Steam match they worked out themselves (an edition), and a name for the debug view's item list.

## 3.0.79

- **Lighter on every site.** The page watcher no longer scans the page again after the script's own changes (its classes, frames, labels, Steam buttons and the panel); only the site's changes start a scan. Fanatical's deals page went from about 20 scans to 5, with the same marking.
- The filter checks unmatched cards again only when needed (once, shortly after cards change), instead of looking through every unmatched card each time one is hidden.
- The page fill stops watching for page changes when no cards are added.

## 3.0.78

- **Filter and page fill: safety fixes from a code check.**
  - A page that couldn't be loaded for filling no longer puts its full address (with its query string) in the debug log; it's recorded as an error like any other, without the query.
  - The page fill's timers are guarded like the rest of the script, and the hidden frame always finishes and is removed, so one failed copy can't stop filling on that page.
  - The panel is redrawn at most once a second while the filter hides or shows cards, instead of once per card.

## 3.0.77

- **The filter works on Humble.** Humble's frame and label sit on the card's cover, deeper inside the card, which the filter didn't recognise as a card, so nothing was hidden. Now owned cards are hidden on the store's carousels and on its search and "view all" lists.
- **Humble's search and "view all" lists are filled with its own Load More button.** While the filter hides cards on `/search`, the script presses Load More (up to 3 times) until as many show as the page started with. These are Humble's own cards, so everything on them works. The panel says how many were loaded ("50 more loaded (Load More × 1)").

## 3.0.76

- **Page fill on Eneba, GameSeal and AllKeyShop.** Their listings (`/store/games`, `/steam/`, the catalogue) are filled from the next pages like Fanatical's when the filter hides cards. GameSeal doesn't allow its pages in a frame, so its next page is downloaded and read instead.
- Added cards' pictures now always load: lazy pictures (AllKeyShop, GameSeal) are set again on the copies, and the hidden frame scrolls through the page so shops that draw pictures only as they come into view (Eneba) draw all of them.

## 3.0.75

- **Filtered pages are filled from the next pages.** While the filter hides cards on Fanatical's search and listing pages or Kinguin's listings, the cards of the next result pages are added to the grid, until as many show as the page started with, or 3 pages were added. They're marked and filtered like the page's own; the panel's count says how many were added ("13 hidden (owned) · 36 added from the next page").
  - Added cards are copies: their links work, but the shop's own buttons on them (add to cart, wishlist heart) don't.
  - Changing page, or switching the filter back to All, takes the added cards out.
  - Humble Bundle has no paged listings now (its store is carousels, its bundle pages show everything at once), so there's nothing to add there.
  - Other paged shops can take part with a short entry in the script (where the grid is and which URL parameter holds the page number).

## 3.0.74

- **New: filter for listing cards.** Settings has a new group, "Filter", with "Cards to show": **All** (the default), **Hide owned** or **Wishlist only**. Your choice is saved like the other settings and applies on every site with marked cards.
  - Hide owned hides only fully owned (green) cards. Partly owned, wishlisted, ignored, not owned and unmatched cards stay.
  - Wishlist only keeps wishlisted games and packs with a wishlisted game in them.
  - The grid closes up around hidden cards. Only cards are hidden, never a link in text or the game on its own product page. Cards the script doesn't check (such as mystery bundles on Fanatical's listings) always stay.
- **"Show how many are hidden"** (on by default) shows "7 hidden (owned)" in the panel and its bar while a filter is on. Switch it off to hide the count.

## 3.0.73

- **Editions are no longer matched to a different edition.** "Marvel's Spider-Man 2 - Digital Deluxe Edition" was matched to the plain Spider-Man 2, because the last matching step left the edition words out of both names. Steam packages (editions) are now only matched with their edition kept.
- **Editions found under Steam's own name for the game.** A store's "Evil Genius 2: World Domination Deluxe Edition" now matches Steam's "Evil Genius 2 Deluxe Edition": when the game is certain, the package with the same edition is used, as long as only one package has it.
- **Editions Steam doesn't sell on its own are marked partly owned** (purple) when you own the game, instead of owned, since the edition's extras can't be checked. "Standard Edition" counts as the game itself.
- Saved name lookups are cleared once, so editions are looked up again.

## 3.0.72

- **Editions of games you own are marked partly owned.** When a store's edition ("STARFIELD - Premium Edition") is found on Steam as a package you don't own, but you own the game itself, the card gets the purple PARTIAL marking instead of nothing. This works for every site that looks names up on Steam. Saved name lookups are cleared once, so editions are looked up again and pick this up.
## 3.0.71

- **Key shops: more region tags left off names.** Kinguin, Gamivo, Difmark and GameSeal titles with a region (Europe, Asia, North America, Latin America, TR, AR, CIS, RU, BR, MENA, SEA and more, besides the earlier EU, US, RoW and Global) are now matched on Steam. Combined regions ("EU/NA", "EU & UK"), regions in brackets ("(EU)") and regions at the very end of a title are handled too. Region codes are only taken in capitals, so names like "Among Us" stay whole.

## 3.0.70

- **Kinguin's grid view shows the marking again.** In a narrow window Kinguin switches to grid view and puts the cover image on a higher layer, which hid the frame and label. They now sit above the image and under the discount badge.
- **More key shop names found on Steam.** Kinguin, Difmark, Gamivo and GameSeal titles ending in "RoW" (rest of world) or "DLC" now have that left off before the Steam search, so games like "Baldur's Gate 3 RoW" are matched.

## 3.0.69

- **Kinguin's Steam games page is marked.** Kinguin's cards on /steam-games (and its list view) no longer carry the marker the script looked for, so nothing was found there. Cards are now found from the game's name link, which every listing card has.

## 3.0.68

- **gg.deals and IsThereAnyDeal are off unless you switch them on.** Both already show your owned and wishlisted games themselves (gg.deals with a linked Steam account, IsThereAnyDeal with its collection, waitlist and ignore lists), so marking them twice isn't needed. Settings has a new group, "Sites with their own library marking", with a switch for each: "Mark games on gg.deals" and "Mark games on IsThereAnyDeal". Both start off; your choice is saved like the other settings. Switching one while you're on that site reloads the page so it takes effect at once.
- On those two sites, while marking is off, the panel says so, with a link straight to Settings.

## 3.0.67

- **New site: Digiphile.** Its collections (bundles) are marked from Digiphile's own Steam IDs, so there's no guessing by name and no Steam searches. Each game gets the frame, label and Steam button on its cover; items without a Steam ID (wallpapers, books) are left alone.
- **itch.io creator pages** (`name.itch.io`) are marked like the rest of itch.io. The script didn't run on them before.

## 3.0.66

- **New sites: gg.deals, IsThereAnyDeal and AllKeyShop.** Their deal lists show every store's price for a game, so games you own, have wishlisted or ignored are now marked there, whichever store the deal is from. None of them shows Steam IDs, so each game's name is looked up on Steam.
  - gg.deals: frame, label and Steam button on each game's cover; only games and DLC.
  - IsThereAnyDeal: the whole row is outlined and the Steam button sits after the title, since the thumbnail is covered by IsThereAnyDeal's own buttons.
  - AllKeyShop: frame, label and Steam button on the cover; the platform in the name ("GTA 6 Xbox Series") is left out, and accounts and Windows or Office licences are skipped.

## 3.0.65

- **New site: Green Man Gaming Bundles.** The script didn't run on greenmangamingbundles.com at all. Bundle pages are now marked: each game's name is looked up on Steam, with the frame, label and Steam button on its cover. The Steam button doesn't also open Green Man Gaming's product popup; clicking the game still does.

## 3.0.64

- **IndieGala bundle pages are marked again.** IndieGala now serves the bundle games' covers from its own servers, named by the game's Steam ID, instead of from Steam's, so the script found the games but no Steam IDs. It reads them from the new image names now.
- **IndieGala bundle games get their Steam button,** bottom-right on the cover. The button was made but never added to the page.

## 3.0.63

- **Kinguin, Gamivo, Difmark and GameSeal home pages are marked.** 3.0.62 only covered their store listings; each home page builds its game rows with cards of its own, which the script didn't look at. Rows that load as you scroll are marked too.

## 3.0.62

- **New key shops: Kinguin, Gamivo and Difmark.** Their store listings are marked like Eneba's: each game's name is looked up on Steam, whatever launcher or console the key is for, with the frame, label and Steam button on the cover.
- **GameSeal works.** It had guessed rules that never found anything; its store listings are now marked the same way.
- On all four, Steam accounts, mystery and random keys, gift and wallet cards, game currency and subscriptions are left alone. The shops' own badges (discounts, "GIFT", the platform) stay on top of the label.
- **The marking never takes a click,** on any site. Some shops (Difmark) made the frame catch clicks meant for the product.

## 3.0.61

Matching names:

- **Deluxe and other editions are found.** Steam's search finds nothing for "NBA 2K27 Deluxe Edition", "Resident Evil Requiem Deluxe Edition" or "Hogwarts Legacy Digital Deluxe Edition". When a name with edition words at its end isn't found, the game is now searched without them, and the edition is matched to Steam's own package of that name when there is one (checked: all three are). If Steam has no such package, the edition counts as the game, as before.
- **An edition name missing "Edition" is matched.** "METAL GEAR SOLID Δ: SNAKE EATER DIGITAL DELUXE" is Steam's "…Digital Deluxe Edition" package. It used to tie with the standard "…SNAKE EATER" package, so neither was picked.
- Names saved as "not found" are kept for a day; click **Retry misses** in the panel to look them up again right away.

## 3.0.60

- **Fanatical: the Steam button sits bottom-right on the cover on every card.** The grid, flash-deal and other listing cards had it in the price bar at the bottom of the card. Checked on the deals, home, top sellers, search, bundle and pick-and-mix pages. Game pages keep it next to the title.
- **Fanatical's top sellers and store search are marked.** Those pages are built differently, and the script didn't look at them at all.

## 3.0.59

- **Fanatical carousel cards: the Steam button sits on the cover.** On the deals page's carousels the button sat below the card and didn't move with it on hover, because the card is taller than what shows (its details are hidden until hover). The button now sits bottom-right on the cover, and the frame and label go on the cover too, so nothing hangs below the card.

## 3.0.58

- **Fanatical's deals page and store listings are marked.** Fanatical fills these pages from its search data, which has each product's name but no Steam ID, so nothing was marked there. Games on those pages are now looked up on Steam by name, like on Humble and Eneba; bundles in the listings are left alone. Bundle, pick-and-mix and game pages still use Fanatical's exact Steam IDs.
- **More Fanatical cards are found:** the carousel cards on the deals and home pages are recognized as cards.
- **Debug report:** a new line counts the Fanatical products seen without Steam data.

## 3.0.57

- **Fanatical: no extra data request after moving to another page.** When Fanatical changes pages without reloading, the script could ask for the new page's product data itself before Fanatical's own request had arrived, so the data was fetched twice. Now it waits 2 seconds on every new page, as it does on the first one, before asking.

## 3.0.56

- **The script starts as soon as a page does.** It used to wait until the page had finished loading, which your userscript manager decides on its own (Tampermonkey and Violentmonkey even differ). Now it starts right away: your Steam data and Fanatical's product data are read from the very start, and the panel and marking follow as soon as the page's content is there. On Fanatical, this should make a background tab or a slow computer miss the page's data less often; the script still asks for it itself when it does.
- **Debug report:** "Fanatical fetch hook" now says how soon after the page started loading it was installed.

## 3.0.55

- **itch.io works.** Nothing was ever marked there: the script looked for game cells under a name itch.io no longer uses, and read the title from the wrong place. Browse pages (such as Top rated) are now marked, with a Steam button on each game's thumbnail. Creator pages (`name.itch.io`) are still not covered.

## 3.0.54

- **Reddit support is dropped.** The script never actually ran on old.reddit.com, and it won't be fixed. The script no longer asks to run there at all.

## 3.0.53

- **A lookup that failed is tried again, and no longer shown as "no match".** When Steam didn't answer (a network problem, a timeout, or the one-minute pause after "too many requests"), the game stayed unmarked until you reloaded the page, and the Items tab listed it as "no match". Now it's listed as "lookup failed (Steam didn't answer)" and looked up again about 15 seconds later, or just after the pause ends, up to 3 times. This covers Humble, Eneba, itch.io and Fanatical products looked up by name. The debug report counts the retries.

## 3.0.52

- **A partly owned pack on Humble is marked once.** A card naming two games ("Game One + Game Two") with only one owned got an outline around the whole card as well as the frame on its cover. Now it gets the frame only, like every other marked card.

## 3.0.51

- **Humble book bundles are left alone.** Books aren't on Steam, so their cards are no longer considered. Today they were already skipped, only because Humble gives book covers no name; a book named like a game can't be marked as that game if that changes. Software bundles are still checked.

## 3.0.50

- **The panel stays on Humble.** Since Humble rebuilt its site, the panel could appear and then vanish: Humble draws its page again after loading and removes everything it didn't make, the panel included. The panel is now put back whenever a site removes it, on every site. The debug report counts how often that happened.

## 3.0.49

- **Humble Choice games are marked.** On the member page, this month's games are marked owned, wishlisted or ignored, with a Steam button. A title that adds its DLC ("Mafia: The Old Country + 2 DLC Packs") is matched as the game, and offers that aren't games ("IGN Plus Subscription") are skipped.

## 3.0.48

- **Humble bundle pages are marked again.** Humble rebuilt its site in November 2026, and the script found no games on bundle pages any more. Games are found on the new pages, by the name on each cover. The frame and label are on the cover, Humble's own badges (such as the rating) stay on top of the label, and the Steam button doesn't also open Humble's game details.

## 3.0.47

- **Steam requests wait in line, 4 at a time.** A page with many new titles used to send every lookup at once (19 searches within a second on a Humble bundle). Steam doesn't publish its limits, but others have measured roughly 200 requests in 5 minutes, and keeping on after Steam says "too many requests" can get you blocked for a while. Lookups now run 4 at a time, which barely changes how fast a page is marked.
- **New setting: Requests at once (1, 4 or 8).** 8 is faster on big pages but reaches Steam's limit sooner; 1 suits slow connections. Hover the "i" next to it for a short explanation.
- **When Steam says "too many requests", lookups pause for a minute.** Nothing looked up during the pause is saved as "not found", so it's tried again later. The debug report shows the most requests that ran at once and whether Steam said too many.

## 3.0.46

Matching names:

- **Exact names hidden by Steam's quick search are found.** The quick search shows only a few results, so a short name could be pushed out by longer ones: "Mystical" was behind "Mystical Map", "Mystical Tactics" and three others. When the quick search is full and has no exact match, the store's full search (50 results) is checked too.
- **A store's own edition of a game counts as the game.** "Paradise Killer: Perfect 25 Edition" isn't sold on Steam under that name; when the part before ":" is exactly a Steam game's name and nothing else matches, that game is used.

## 3.0.45

- **The panel stays on top of other add-ons.** Another add-on's bar along the bottom of the page (seen with a deals extension on Eneba) could cover the panel completely. The panel is now shown in the browser's top layer, above everything else on the page; browsers without that feature get the highest possible layer instead.

## 3.0.44

Matching names:

- **Eneba keys for other launchers and consoles are checked against your Steam library.** GOG, EA app, Ubisoft Connect, Epic, Xbox, PlayStation and Nintendo keys used to be skipped. Now a game you already own on Steam is marked, whatever platform the key is for. Only Steam ownership is checked.
- **More names are found on Steam.** Steam's search finds nothing when the name has brackets or " - " in it ("Dungeons - The Dark Lord", "DOOM (2016)"), so those are left out of the search; the full name is still what's matched. A year in brackets is also dropped when nothing matches with it: "DOOM (2016)" is Steam's "DOOM".
- **Eneba titles are cleaned up better:** "(DLC)" and console names in brackets, "PC" without brackets, "Steam Altergift" and dashes between the words are removed.
- **Eneba items that aren't games are left alone:** mystery keys ("1 Random"), gift cards, Steam accounts, and page headings that aren't a product (such as "Steam Gift Cards").

## 3.0.43

- **Tabs open at the same time no longer erase each other's saved lookups.** Each tab used to write back the whole copy it read when the page loaded, so the last tab to save wiped what the others had saved, and those titles were looked up on Steam again next time. Now each tab changes only its own entries, and a tab also uses lookups another tab saved after it loaded.
- **"Clear saved lookups" takes a second click.** Saved lookups are shared by every tab, so the first click asks you to click again; it goes back after 4 seconds. A clear also can't be undone by another tab that was already open.

## 3.0.42

Steam data reliability:

- **Your saved Steam library is no longer wiped when you're signed out of Steam.** Signed out, Steam still answers, but with every list empty, and the script used to save that over your library, so nothing was marked until you signed in and refreshed. Now an answer with no owned games or packages is never saved: your saved data is kept, and the panel and the minimized bar ask you to sign in at store.steampowered.com.
- **Pages are marked as soon as your Steam data arrives.** Items on the page before the data came in (on a first install, after clearing saved data, or on a slow connection) used to stay unmarked until the page was reloaded. Now everything on the page is marked again when fresh data is saved.
- **Steam requests time out after 20 seconds** instead of waiting forever, and the debug report says so.

## 3.0.41

Error handling, so a problem in the script never breaks the site and is easy to report:

- **The script can't break the site.** Everything that runs on its own (page scans, Steam buttons and the pack menu, timers, the panel's buttons and settings, Fanatical's data hook) records its errors instead of letting them escape. On Fanatical, the page always gets its own data untouched, and an error in the script never reaches Fanatical's code or its error reporting.
- **Start-up runs in separate steps.** If the panel can't be built, the Steam data is still fetched, marking still runs, and a small notice in the corner offers to report the problem. (Before, a failed panel also stopped the Steam data from being fetched.)
- **The panel shows when something went wrong:** a red line with links to the details and to Report a problem, and an error count on the minimized bar.
- **Report a problem** copies the full debug report and opens a new GitHub issue with a few questions and the report filled in. When the report is too long for that, the overview is filled in and the description asks you to paste the full report from the clipboard.
- **Debug report:** a new Errors section lists each error once, with the task that failed, the message, how often it happened, and where in the script.
- **Debug report privacy:** error messages and stack traces no longer include anything that can identify you. Web addresses lose their query and # part, browser extension addresses (which carry a per-browser ID) and local file paths are replaced, and code outside this script shows as [other code]. The script's install address is cleaned the same way, since a script installed from a local file would show its path.
- Errors while refreshing the Steam data are recorded instead of silently dropped.

## 3.0.40

- Internal: the script's own functions and variables use `camelCase` (for example `debugLog`, `siteMapping`). Storage keys, setting IDs and CSS class names keep their names, so saved data and settings carry over. No change in behavior.
- CONTRIBUTING: the naming rule is in the code style.

## 3.0.39

- Internal: sites that only have a game's name (Humble Bundle, itch.io, Eneba) share one helper to look it up, list it in the debug view and mark it. Marking doesn't change; a failed lookup's log line now names where the name came from.

## 3.0.38

- A product with no Steam ID of its own but with a list of its DLC (Fanatical's Resident Evil 6 Complete) is marked as the game that DLC belongs to, read from Steam's own DLC details. In the RE6 Complete & RE7 Double Pack, RE6 Complete is now found, so the pack counts both games.
- Debug report: the saved-lookups line for package checks is now "Steam ID checks", and also counts these DLC checks.

## 3.0.37

- The minimized panel bar has an open button at its end, in the panel's button style, so it's clear the bar opens the panel. Hovering the bar lights the button up.

## 3.0.36

- Internal: checking a store's Steam ID, turning a product's contents into a pack, and resolving a product (its ID, then its contents, then its name) are now shared code that any site can use, instead of being part of Fanatical's. Marking doesn't change.
- Package checks are saved under a new name, so ones saved by 3.0.34 and 3.0.35 are made once more. The debug report counts them separately from titles and Fanatical products.

## 3.0.35

- Internal: the code is reordered so it reads top to bottom (settings, utilities, Steam data, title matching, marking, sites, panel, start-up), with the site handlers alphabetical and each starting with a note on the pages it covers. No change in behavior.
- Docs: CONTRIBUTING describes the new order and how settings are added; README lists the IGNORED pack state and NOT FOUND, and its privacy section covers the package checks and Fanatical requests added in 3.0.33 and 3.0.34.

## 3.0.34

- Fanatical packs: a game that Fanatical lists under the wrong kind of Steam ID (Resident Evil 5 in the RE4 & RE5 Gold Edition Double Pack) is checked on Steam and marked by the right one. The same goes for single products.
- Fanatical packs: a product inside a pack that has no Steam ID of its own is looked up like any other, and a compilation inside a pack adds its games. Products that still can't be found count as not owned, so a double pack always counts both, and show as NOT FOUND in the pack menu.
- Saved lookups are cleared once, so packs saved by earlier versions are looked up again.
- Debug report: counts Steam package-details requests.

## 3.0.33

- Fanatical: games are marked even when the page loads its data before the script starts, for example in a tab opened in the background or on a slower computer. Previously nothing was marked until the page was refreshed.
- Debug report: shows whether the tab was in the background when the script started, and when the script had to ask Fanatical for a page's data itself.

## 3.0.32

- Removed the Fanatical bundle-card summaries added in 3.0.26. They never showed reliably on live pages, and Fanatical's cards change shape on hover. The setting is gone too.

## 3.0.31

- The minimized bar fills down to the bottom edge in the panel's colors, with its text above the browser's link and loading text.

## 3.0.30

- Panel settings switch and update the moment you click them.
- The minimized bar shows your owned, wishlisted and ignored counts and when your Steam data was fetched, and sits a little above the bottom edge so the browser's link and loading text doesn't cover it.
- Debug: a little more spacing, items seen twice (a site redrawing its cards) are listed once, and every panel action and any panel error is logged.

## 3.0.29

- **New corner panel**, in Steam's colors:
  - **[−] minimizes it** to a small bar showing your owned count; click the bar to open it again. This is remembered on every site (it used to have [close], which hid it until the page was reloaded).
  - **Settings (gear):** panel size (Auto, Small, Normal, Large, 4K), which corner it sits in, labels on cards, bundle summaries, and Steam links opening in a background tab, each on or off. The optional Steam Web API key moved here, with a switch to use it; switching it clears saved lookups and fetches your Steam data again.
  - **Debug (bug):** Overview, Items and Log tabs, Copy all, and a "Report a problem" link. Items lists every game the script looked at on the page, where its Steam data came from, and the result, including ones it couldn't match.
  - The debug report now also shows your settings, requests made on the page by source, how many items each site rule found, page scan timings, window size, and saved lookups by kind.
- The panel now says "fetched just now" instead of "just now ago".

## 3.0.28

- Internal cleanup. No change in behavior.

## 3.0.27

- Debug report: errors while scanning a page are logged, and Fanatical bundle cards are counted (found, checked, shown).

## 3.0.26

- Fanatical: bundle cards on listing pages show a summary of the Steam games inside: how many you own, have wishlisted, and don't have yet. Each bundle is checked once a day, only when its card comes into view.

## 3.0.25

- **Pack menu.** A pack's Steam button opens a list of the games inside, each showing whether you own it, have it wishlisted or ignored. Clicking a game opens its Steam page in a background tab; the menu stays open. Click outside it or press Esc to close.
- Steam buttons open the Steam page in a background tab, so the store page keeps focus.

## 3.0.24

- Games with "+" in their name (like DOOM + DOOM II) are found on Steam. Steam's search returned nothing for them.

## 3.0.23

- Fanatical: the Steam button sits on the bottom-right of the cover image, and marked cards are no longer taller than the rest (packs and unmarked cards looked pushed down).

## 3.0.22

- **Packs.** Products that bundle several Steam games (collections, 2-in-1s) are marked by what's inside: OWNED 7/7 when you own all of it, purple OWNED 3/7 when you own some, WISHLIST 2/7 (dashed) when you own none but some are wishlisted.
- Fanatical: products without a Steam ID of their own are now checked. Their contents come from Fanatical's product data, or the name is looked up on Steam.
- Fanatical: cards are checked as soon as Fanatical's data arrives, instead of waiting for the page to change.
- Humble Bundle, Eneba and itch.io: a product named "Game One + Game Two" that isn't a single Steam product is checked game by game.

## 3.0.21

- Eneba: the label band runs the full width of the card; the wishlist heart stays on top of it.

## 3.0.20

- Fanatical: the marking stays visible while hovering a card again (3.0.19 let Fanatical's hover overlay cover it).

## 3.0.19

- Marked cards on Humble Bundle, Fanatical and Eneba look the same and can't be distorted by the site's own styles (like Humble's hover). The site's own badges stay on top of the label, and the marking stays inside the card instead of drawing over floating bars and menus.

## 3.0.18

- Humble Bundle: hovering over a marked game no longer fills its image with the marking color.

## 3.0.17

- Internal cleanup. No change in behavior.

## 3.0.16

- **Faster marking on busy pages.** Page watchers now rescan at a steady rate (soon after a change, then at most once per interval) instead of waiting for the page to go quiet. Fanatical's page never goes quiet, so marking took about 7 seconds. This is the likely cause of the old "loading takes forever, sometimes never".
- **Card frame drawn on top.** Card-style items (Eneba, Humble, Fanatical) get their frame as an overlay above the card, so the card's image can't hide it. Fanatical previously showed the frame around the bottom half only.
- **Fanatical:** the label text is right-aligned, clear of Fanatical's own top-left badges (NEW TO BUNDLE, IN LIBRARY), which were cutting it off.

## 3.0.15

- Eneba: the label band stops short of the top-right corner, so Eneba's wishlist heart is no longer covered.

## 3.0.14

- The OWNED / WISHLIST / IGNORED label is now a full-width colored band across the top of the card, and the outline is thicker (4px), so marked cards stand out from unmarked ones at a glance. Eneba draws its own thin border on every card, which is why the 3.0.13 outline blended in.
- Eneba's Steam button sits on the band's left end.

## 3.0.13

- **New marking look (all sites):** a solid outline drawn on top of the item (green owned, blue wishlisted, gray dashed ignored) plus a small **OWNED / WISHLIST / IGNORED** label on card-style items (Eneba, Humble, Fanatical). The item's own colors are untouched and nothing is faded any more. The 3.0.12 ring was drawn underneath the card's picture, so it was barely visible, and the fade on ignored items read as "greyed out".
- Humble: the outline and label go on the game's image, as before; the tile itself is no longer filled.
- Look settings are CSS variables (`--bh-color-owned`, `--bh-color-wished`, `--bh-color-ignored`, `--bh-outline-width`, label position and text color) for a future settings panel.

## 3.0.12

- **Easier-to-read marking.** Owned and wishlisted items now get a bright colored ring with a soft glow (green owned, blue wishlisted) instead of a solid green/blue fill with forced white text. The item's own colors and text are untouched, so it stays readable on dark sites and with dark themes. Ignored items get a gray ring and are faded much less (70% instead of 30%). Colors, ring width, glow, an optional tint (off by default) and the fade are CSS variables (`--bh-rgb-owned`, `--bh-ring-width`, `--bh-glow-strength`, `--bh-tint-strength`, `--bh-ignored-opacity`) for a future settings panel.
- **Eneba support** (store, search, home page rows and product pages). Eneba shows no Steam IDs, so items are matched by title ("HELLDIVERS 2 Steam Key (PC) GLOBAL" is looked up as "HELLDIVERS 2"). Only Steam products are checked. Cards are found without Eneba's generated class names. The ring doesn't change card size, so Eneba's hover animation is unaffected, and the Steam button sits top-left, clear of Eneba's wishlist heart.

## 3.0.11

- Debug view: the tab row is a single fixed line, and "copied" now appears as a small label floating over the report's corner, so pressing [copy] no longer shifts the layout.

## 3.0.10

- **Package lookup fix.** Steam's app details answered with an empty package list when asked only for `package_groups`. The script now asks for `basic,packages,package_groups`, which returns the list, and also accepts the answer when the userscript manager delivers it as text (Tampermonkey on Firefox). Found from the debug report: `packages of 21090 -> []`.
- Saved lookups are discarded once so those misses are retried.
- **Debug view has tabs:** Overview, Log and Steam API. **[copy]** stays visible and always copies the full report (all tabs, the whole log).
- Expanded views (debug, Steam settings) keep the panel's normal width and wrap their text instead of widening the panel. The debug text scrolls past 40% of the window height; nothing is cut off.
- Steam API tab: key status and format, plus request and error counters ready for future API features (`steam_api.noteRequest`).

## 3.0.9

- **Steam button** in the corner panel opens Steam settings. For now it only has an optional Steam Web API key field (save, clear, shows the last 4 characters). The key is stored in the userscript manager and is **not used by anything yet**. It's never written to the log or the debug report.
- Panel views (debug, Steam settings) open one at a time.
- Debug report additions:
  - the update URL the installed copy uses, and the manager's injection mode
  - "Page at script start", which shows when a site changed pages without reloading
  - when the script started and when the first item got marked
  - items with more than one Steam button (the Fanatical hover duplicate)
  - on Fanatical: whether the data hook is installed and how many items it captured Steam data for
  - an error line whenever a Humble or itch.io tile title comes out empty

## 3.0.8

- **Debug button.** A bug icon in the corner panel opens a debug report with [copy] and [refresh]. The report uses `[Section]` headers and `Setting = value` lines and covers:
  - Script: version, userscript manager, page, which site handler ran
  - Steam data: when it was last fetched, whether this page's fetch worked (and the HTTP error if not), owned/wishlisted/ignored counts, and a warning when there are no owned apps (usually not signed in to the Steam store)
  - Title lookups: saved matches and misses, saved format version
  - This page: how many items were marked, Steam buttons, page watchers, errors, and Fanatical's Steam data count on Fanatical
  - The last 80 log lines: Steam fetches, every title lookup step, site handler errors
- Steam fetch failures, site handler errors and title lookups now go through one log, shown in the report and in the browser console (`BH lookup:`, `BH steam:`, `BH error:` and so on).
- The panel is now built from sections (`addPanelSection`), each with its own HTML, CSS, setup and update, so new panel features can be added without touching the rest. Its look is unchanged.

## 3.0.7

- **[retry misses]** link in the corner panel: forgets saved title misses (keeps matches) and reloads the page, so missed titles are looked up again right away.
- Title lookups log each step to the browser console (filter on `BH lookup`): the exact title read from the page, Steam's search results, the package checks and the outcome. This is for tracking down titles that don't match.

## 3.0.6

- Package lookup fix: Steam's search doesn't find F.E.A.R. when searched as "FEAR" (it returns Fear & Hunger and others), but does as "F.E.A.R.". When the part before the colon is a single all-caps word of 2 to 8 letters (FEAR, STALKER, QUBE), the package lookup also searches it spelled with dots. This only runs when the earlier searches found nothing.
- Saved lookups are discarded once, so misses saved by 3.0.5 are retried.

## 3.0.5

- **Steam packages.** When a title isn't a single Steam game, the script checks whether it's a Steam package (a compilation or edition sold under its own name), and colors it by your owned packages. Example: Humble's "FEAR: Ultimate Shooter Edition" is Steam package 4384, which is sold on the F.E.A.R. store page.
- How: it searches the part before ":" or " - " ("FEAR"), then reads the package list of up to 2 matching games through Steam's public store data. No Steam API key needed. This only runs when the normal lookup finds nothing, and the result is saved like other lookups.
- The Steam button on a package tile opens the package page (`/sub/...`).
- Saved lookups from 3.0.4 are discarded once (format change), so the first visit to each bundle searches again.

## 3.0.4

- **Saved title lookups.** Humble Bundle and itch.io title lookups are now remembered between visits: matches for 30 days, misses for 1 day. A repeat visit to a bundle makes no Steam searches. Failed searches (network errors, Steam errors) are never saved. Identical titles on one page share a single search.
- **Matching fallbacks.** When a title doesn't match exactly, these are tried in order, using the same Steam search results (no extra requests):
  1. Greek letters spelled out: "Metal Gear Solid Delta" matches "METAL GEAR SOLID Δ".
  2. Bracketed collection names ignored: "[NINJA GAIDEN: Master Collection] NINJA GAIDEN Σ" matches "NINJA GAIDEN Σ [NINJA GAIDEN: Master Collection]".
  3. Roman numerals as whole words, never the first word: "Broken Sword 2" matches "Broken Sword II".
  4. Trailing edition words (Definitive, Deluxe, GOTY, Remastered, HD and so on) ignored on both sides: "Okami" matches "Okami HD".
- The fallbacks never guess. If more than one different Steam game fits, the tile is left unmarked.
- Greek letters are no longer silently dropped during matching.

## 3.0.3

- Title matching (Humble Bundle, itch.io) now ignores case, periods, apostrophes, other punctuation, accents, ™/®/© and "&" vs "and". For example, Humble's "FEAR 2: Project Origin" now matches Steam's "F.E.A.R. 2: Project Origin". Titles still have to match word for word, so editions and sequels aren't guessed.

## 3.0.2

- **Back to the working 2.0 code.** 3.0.0 and 3.0.1 were built on a merge with Bundle Dude 2.9.13, and Humble Bundle tiles stopped being colored. 3.0.2 uses the last working 2.0 Extended code (2.9.6) unchanged. Only the name, update links and credits are new.
- Fixes and improvements will now be added one at a time and tested on live sites. Ideas from the Bundle Dude merge are tracked as separate candidates.

## 3.0.1

**Broken release:** Humble Bundle tiles were still not colored. Replaced by 3.0.2.

- Humble Bundle: restored 2.0's tile coloring. Uses Humble's own tile and image elements again, and the background override now applies.
- Humble Bundle: logs each tile's title, Steam ID and result to the browser console, to make mismatches easier to spot.

## 3.0.0

**Broken release:** built on the 2.10.0 merge, which stopped Humble Bundle tiles being colored. Replaced by 3.0.2.

- Renamed to **Bundle Helper Reborn 3.0** and moved from a GitHub Gist to a full repository, so changes can be contributed back with pull requests.
- Updates now come from this repository. Installs of the 2.0 Extended Gist version are separate scripts. The final Gist version shows a notice pointing here.
- Includes everything in 2.10.0.

## 2.10.0

**Reverted.** Published briefly on the Gist on 2026-10-29, then replaced there by 2.10.1 (the 2.9.6 code plus a notice pointing to this repository), and reverted here in 3.0.2. None of the changes below are in the script today; the ones still wanted are being added back one at a time.

Merged improvements from [Bundle Dude](https://gist.github.com/DickHorner/cc55aa516c389b11b93661a49f9e658a) v2.9.13 by J Luetkens (DickHorner), a GPL-3.0 fork of 2.9.6.

Taken from Bundle Dude:
- The script starts at document-start, so the Fanatical data hook is in place before the page's first requests.
- Steam profile data is validated before it's cached, and nothing is marked until valid data is loaded.
- Refreshing from the panel re-marks the page. The panel shows how many Humble items matched.
- Title matching ignores ™/®, accents, punctuation and "&" vs "and", treats "Standard Edition" as the base game, searches DLC as a fallback, and tries the page language before English.
- Humble Bundle: uses a Steam ID on the tile when there is one, covers more page layouts, and leaves tiles retryable until they resolve.
- Steam images are detected via `srcset`. SteamDB reads `data-appid` / `data-subid`. HRK Game, GameSeal, Tiltify and G2A also check Steam image URLs and re-run as the page changes.
- `*.itch.io` pages and `old.reddit.com` are routed correctly.

Changed or left out:
- No "only one owned game in the search results" guess, because it could mark a sequel or a similarly named game as owned.
- No hardcoded per-game title mappings.
- itch.io keeps title matching (itch tiles almost never contain Steam IDs), with the same retry safeguards as Humble.

## 2.9.6 and earlier

Published as [Bundle Helper Reborn 2.0 - Extended](https://gist.github.com/SentaiBrad/076c6966ddfe4c328e90ccc8396720f7). Its revision history lives in that Gist.
