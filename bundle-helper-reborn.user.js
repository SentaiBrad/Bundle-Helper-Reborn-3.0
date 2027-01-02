// ==UserScript==
// @name            Bundle Helper Reborn 3.0
// @namespace       https://github.com/SentaiBrad/
// @author          SentaiBrad
// @version         3.0.130
// @description     Marks the Steam games you own, have wishlisted or ignored on bundle and game store sites (Humble Bundle, Fanatical, Eneba and more), including packs and bundles, with a Steam button on each game.
// @match           *://gg.deals/*
// @match           *://isthereanydeal.com/*
// @match           *://allkeyshop.com/*
// @match           *://www.allkeyshop.com/*
// @match           *://sgtools.info/*
// @match           *://www.sgtools.info/*
// @match           *://steamgifts.com/*
// @match           *://www.steamgifts.com/*
// @match           *://www.fanatical.com/*
// @match           *://fanatical.com/*
// @match           *://www.indiegala.com/*
// @match           *://indiegala.com/*
// @match           *://www.humblebundle.com/*
// @match           *://humblebundle.com/*
// @match           *://steamdb.info/*
// @match           *://www.steamdb.info/*
// @match           *://steamground.com/*
// @match           *://www.steamground.com/*
// @match           *://hrkgame.com/*
// @match           *://www.hrkgame.com/*
// @match           *://gameboost.com/*
// @match           *://www.gameboost.com/*
// @match           *://gameseal.com/*
// @match           *://www.gameseal.com/*
// @match           *://greenmangaming.com/*
// @match           *://www.greenmangaming.com/*
// @match           *://greenmangamingbundles.com/*
// @match           *://www.greenmangamingbundles.com/*
// @match           *://gamivo.com/*
// @match           *://www.gamivo.com/*
// @match           *://difmark.com/*
// @match           *://www.difmark.com/*
// @match           *://itch.io/*
// @match           *://*.itch.io/*
// @match           *://digiphile.co/*
// @match           *://www.digiphile.co/*
// @match           *://kinguin.net/*
// @match           *://www.kinguin.net/*
// @match           *://tiltify.com/*
// @match           *://*.tiltify.com/*
// @match           *://g2a.com/*
// @match           *://www.g2a.com/*
// @match           *://store.steampowered.com/app/*
// @match           *://steampeek.hu/*
// @match           *://www.steampeek.hu/*
// @match           *://yuplay.com/*
// @match           *://www.yuplay.com/*
// @match           *://eneba.com/*
// @match           *://www.eneba.com/*
// @run-at          document-start
// @noframes
// @grant           GM_addStyle
// @grant           GM_getValue
// @grant           GM_openInTab
// @grant           GM_setValue
// @grant           GM_xmlhttpRequest
// @grant           unsafeWindow
// @connect         store.steampowered.com
// @connect         get.geojs.io
// @icon            https://store.steampowered.com/favicon.ico
// @license         GPL-3.0-only
// @homepageURL     https://github.com/SentaiBrad/Bundle-Helper-Reborn-3.0
// @supportURL      https://github.com/SentaiBrad/Bundle-Helper-Reborn-3.0/issues
// @downloadURL https://raw.githubusercontent.com/SentaiBrad/Bundle-Helper-Reborn-3.0/main/bundle-helper-reborn.user.js
// @updateURL   https://raw.githubusercontent.com/SentaiBrad/Bundle-Helper-Reborn-3.0/main/bundle-helper-reborn.user.js
// ==/UserScript==

/*
Bundle Helper Reborn 3.0
https://github.com/SentaiBrad/Bundle-Helper-Reborn-3.0

Marks the Steam games you own, have wishlisted or ignored while you browse
bundle and game store sites. See README.md for what it shows, the supported
sites and what it saves, and CONTRIBUTING.md for how the code is organized.

License: GPL-3.0-only (https://spdx.org/licenses/GPL-3.0-only.html)
Copyright 2016-2019, 7-elephant (Bundle Helper)
Copyright 2023, Denilson Sá Maia (Bundle Helper Reborn)
Copyright 2026, SentaiBrad
*/

(function () {
	"use strict";

	// Only the page itself, never a frame inside it (@noframes, checked here
	// too for managers that don't read it): a site's own frames (Kinguin's
	// purchase box) would get a second panel and a second set of lookups, and
	// the hidden frame that loads a shop's next result page (see pageFill)
	// only needs the shop's own cards, which the page around it marks.
	if (window.top !== window) return;

	//////////////////////////////////////////////////
	// Settings
	//
	// Every setting is one entry in this list; the settings view is built from
	// it. Saved values are checked against the list when loaded, so an old or
	// damaged value falls back to the default instead of breaking anything.

	const settingsKey = "bh_settings";
	// For the "State" setting and stores' sales-tax prompts.
	const usStates = [
		["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"],
		["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "District of Columbia"], ["FL", "Florida"],
		["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"],
		["IA", "Iowa"], ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"],
		["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"],
		["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"],
		["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"],
		["OH", "Ohio"], ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"],
		["SC", "South Carolina"], ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"],
		["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
	];
	const settingDefinitions = [
		{id: "panel_size", group: "Panel", label: "Size", type: "choice", default: "auto",
			choices: [["auto", "Auto"], ["small", "Small"], ["normal", "Normal"], ["large", "Large"], ["4k", "4K"]]},
		{id: "panel_corner", group: "Panel", label: "Corner", type: "choice", default: "left",
			choices: [["left", "Left"], ["right", "Right"]]},
		{id: "card_labels", group: "Marking", label: "Labels on cards", type: "switch", default: true},
		// `front`: on the panel's main view instead of in Settings.
		{id: "filter", front: true, group: "Filter", label: "Cards to show", type: "choice", default: "all",
			choices: [["all", "All"], ["hide_owned", "Hide owned"], ["wishlist", "Wishlist only"]],
			info: "Hides cards on store and bundle listings. Hide owned hides only fully owned cards (green); partly owned, wishlisted, ignored, not owned and unmatched cards stay. Wishlist only keeps wishlisted games and packs with a wishlisted game in them. On Fanatical, Eneba, GameSeal, AllKeyShop and Kinguin listings, cards from the next pages (up to 3) are added so the page stays full; their links work, the shop's buttons on them (add to cart) don't. On Humble's search and \"view all\" lists, its own Load More button is pressed instead (up to 3 times)."},
		{id: "filter_ignored", group: "Filter", label: "Also hide ignored", type: "switch", default: false,
			info: "Hides cards for games you've ignored on Steam (gray), with any of the \"Cards to show\" choices on the panel. Wishlist only already hides them."},
		// `regionSites`: shown (on the panel's main view) only on the key shops
		// whose titles name a region (regionTagSites).
		{id: "filter_region", front: true, regionSites: true, group: "Filter", label: "Hide out-of-region keys", type: "switch", default: false,
			info: "Hides keys tagged OUT OF REGION: the region in the shop's title (EU, LATAM, ASIA…) leaves out your country (Settings → Stores, or from Steam). Only clear cases are tagged; Global, ROW and keys with no region in the title are never hidden by this."},
		{id: "filter_count", group: "Filter", label: "Show how many are hidden", type: "switch", default: true,
			info: "Shows \"12 hidden\" in the panel and its bar while a filter is on, so a short page doesn't look broken."},
		// Region, currency and state (see "Region, currency and state" below).
		{id: "region_auto", group: "Region and currency", label: "Pick my region and currency on stores", type: "switch", default: true,
			info: "Stores that show another currency or region (AllKeyShop, GameSeal, Gamivo) are switched to yours once per tab, the way their own switch would."},
		{id: "region_country", group: "Region and currency", label: "Country", type: "choice", default: "auto",
			choices: [["auto", "From Steam"], ["US", "United States"]],
			info: "From Steam: your Steam account's country, checked every 30 days. United States when Steam can't tell."},
		{id: "region_currency", group: "Region and currency", label: "Currency", type: "select", default: "auto",
			choices: [["auto", "From Steam"], ["USD", "USD"], ["EUR", "EUR"], ["GBP", "GBP"], ["CAD", "CAD"], ["AUD", "AUD"]],
			info: "From Steam: your Steam account's currency, checked every 30 days. USD when Steam can't tell."},
		{id: "region_state", group: "Region and currency", label: "State", type: "select", default: "auto",
			choices: [["auto", "From my IP"], ...usStates],
			info: "For stores that ask your US state to work out sales tax. From my IP: only when the IP lookup below is on. A state picked here always wins."},
		{id: "region_ip_lookup", group: "Region and currency", label: "Look up my state from my IP", type: "switch", default: false,
			info: "Asks GeoJS (get.geojs.io) over HTTPS, without cookies, at most once every 30 days. GeoJS sees your IP address; only the state is kept, never the IP. Off: nothing is sent."},
		{id: "background_tabs", group: "Links", label: "Steam links open in a background tab", type: "switch", default: true},
		{id: "steam_requests", group: "Steam", label: "Requests at once", type: "choice", default: "4",
			choices: [["1", "1"], ["4", "4"], ["8", "8"]],
			info: "How many lookups the script sends to Steam at the same time. Steam allows only so many requests in a few minutes; going over gets you a short block. 8 is faster on big pages but reaches that limit sooner. 1 is gentlest on slow connections. The script pauses for a minute whenever Steam says too many."},
		// Sites with owned and wishlist marking of their own: off unless switched
		// on. `site` is the handler that checks it; switching it on that site
		// reloads the page so the change shows at once.
		{id: "site_gg_deals", group: "Sites with their own library marking", label: "Mark games on gg.deals", type: "switch", default: false, site: "gg.deals",
			info: "gg.deals can show your owned and wishlisted games itself when you link your Steam account there, so Bundle Helper leaves it alone unless this is on."},
		{id: "site_isthereanydeal", group: "Sites with their own library marking", label: "Mark games on IsThereAnyDeal", type: "switch", default: false, site: "isthereanydeal.com",
			info: "IsThereAnyDeal has its own collection, waitlist and ignore marking, so Bundle Helper leaves it alone unless this is on."},
		{id: "use_api_key", group: "Steam Web API (optional)", label: "Use my API key", type: "switch", default: false},
		// Was "redeemer", off by default, before 3.0.107. Changing any setting
		// saved them all then, so most people have that "off" saved without
		// having chosen it: the new id leaves it behind.
		{id: "redeem_keys", group: "Steam key redeemer", label: "Redeem buttons for Steam keys", type: "switch", default: true,
			info: "On Fanatical's order pages and Humble's library items, puts a Redeem button and a Copy button (the game's name and the key, on two lines) by each revealed Steam key, and a Redeem all button when there are two or more. Keys go straight to Steam's own activation, signed in as you at store.steampowered.com in this browser, and Steam's answer shows by the key. Keys you haven't revealed are left alone. Steam allows about 10 failed tries an hour, then refuses keys for an hour; the buttons wait that out. Keys are never saved."},
	];

	// Text scale for each panel size. "auto" picks one from the window width
	// (which already includes the operating system's display scaling).
	const panelScales = {small: 0.9, normal: 1, large: 1.25, "4k": 1.6};

	let currentSettings = null;

	function loadSettings() {
		const saved = GM_getValue(settingsKey, {});
		currentSettings = {};
		for (const definition of settingDefinitions) {
			currentSettings[definition.id] = isValidSetting(definition, saved?.[definition.id]) ? saved[definition.id] : definition.default;
		}
		return currentSettings;
	}

	function isValidSetting(definition, value) {
		if (definition.type === "switch") return typeof value === "boolean";
		return definition.choices.some(([choice]) => choice === value);
	}

	function getSetting(id) {
		return (currentSettings ?? loadSettings())[id];
	}

	function setSetting(id, value) {
		const definition = settingDefinitions.find((d) => d.id === id);
		if (!definition || !isValidSetting(definition, value)) return;
		// Only this setting is changed, on top of what's saved right now: this
		// tab's own copy can be older than a change made in another tab, and
		// saving all of it would undo that change.
		GM_setValue(settingsKey, {...GM_getValue(settingsKey, {}), [id]: value});
		loadSettings();
		debugLog.add("settings", `${definition.label} = ${value}`);
		if (id === "use_api_key") {
			// Another account's data must never carry over: forget everything
			// saved and fetch the Steam data again.
			clearSavedLookups();
			refreshSteamData().catch(steamRefreshFailed);
		}
		if (id === "region_ip_lookup" && value) {
			// Switched on: look the state up on the next page, whatever was saved.
			GM_setValue(regionKey, {...savedRegion(), ipTime: 0});
		}
		if (definition.site && definition.site === siteHostname()) {
			location.reload();
			return;
		}
		applySettings();
	}

	function panelScale() {
		const size = getSetting("panel_size");
		if (size !== "auto") return panelScales[size];
		if (window.innerWidth >= 2400) return panelScales["4k"];
		if (window.innerWidth >= 1600) return panelScales.large;
		return panelScales.normal;
	}

	// Page-wide effects of the settings; the panel applies its own on update.
	function applySettings() {
		document.documentElement.classList.toggle("bh_no_card_labels", !getSetting("card_labels"));
		applyRedeemerSetting();
		filterAllCards();
		thePanel?.applyLayout();
		thePanel?.update();
	}

	//////////////////////////////////////////////////
	// Convenience functions

	// Returns the Unix timestamp in seconds (as an integer value).
	function getUnixTimestamp() {
		return Math.trunc(Date.now() / 1000);
	}

	// Returns a human-readable amount of time.
	function humanReadableSecondsAmount(seconds) {
		if (!(Number.isFinite(seconds) && seconds >= 0)) {
			return "";
		}

		const minutes = seconds / 60;
		const hours = minutes / 60;
		const days = hours / 24;

		if (days >= 10 ) return days.toFixed(0) + " days";
		if (days >= 1.5) return days.toFixed(1) + " days";
		if (hours >= 10 ) return hours.toFixed(0) + " hours";
		if (hours >= 1.5) return hours.toFixed(1) + " hours";
		if (minutes >= 1) return minutes.toFixed(0) + " minutes";
		else return "just now";
	}

	// Returns just the filename (i.e. basename) of a URL.
	function filenameFromURL(s) {
		if (!s) {
			return "";
		}

		let url;
		try {
			url = new URL(s);
		} catch {
			return "";   // not a valid URL
		}

		return url.pathname.replace(reX`^.*/`, "");
	}

	// Returns a function that runs the callback soon after it's first called,
	// then at most once per `interval` while calls keep coming. A page that never
	// stops changing (Fanatical) still gets scanned regularly.
	function throttle(callback, interval = 1000) {
		let timer = null;
		let lastRun = 0;
		return function() {
			if (timer) return;
			const wait = Math.max(150, lastRun + interval - Date.now());
			timer = setTimeout(() => {
				timer = null;
				lastRun = Date.now();
				callback();
			}, wait);
		};
	}

	// The scans watching each root node. One observer per root serves them all,
	// so a site's changes are read once however many scans watch for them.
	const watchedRoots = new Map();
	let pageWatchers = 0;

	// The script's own changes (its bh_ classes, frames, labels, Steam buttons,
	// the panel) don't need a new scan; every change the site makes does.
	function isOwnNode(node) {
		return node.nodeType !== Node.ELEMENT_NODE ? false : /^(BH-FRAME|BH-LABEL|BUNDLE-HELPER)$/.test(node.tagName) || node.classList.contains("bh_steamlink") || node.name === "bh_fill_frame";
	}

	function withoutOwnClasses(classes) {
		return (classes ?? "").split(/\s+/).filter((name) => name && !name.startsWith("bh_")).join(" ");
	}

	function isSiteChange(record) {
		if (record.type === "childList") {
			// Marking taken away counts too: a site that redraws a cover drops
			// its frame, label and Steam button, and the next scan puts them back.
			return record.removedNodes.length > 0 || [...record.addedNodes].some((node) => !isOwnNode(node));
		}
		if (record.attributeName === "class") {
			return withoutOwnClasses(record.oldValue) !== withoutOwnClasses(record.target.getAttribute("class"));
		}
		return !isOwnNode(record.target);
	}

	// Runs callback now and again whenever rootNode or anything inside it
	// changes, at most once per `interval` ms. Errors are logged, not thrown.
	function watchForChanges(rootNode, callback, interval = 500) {
		const func = throttle(() => {
			const started = performance.now();
			try {
				callback();
			} catch (error) {
				recordError("page scan", error);
			}
			const took = Math.round(performance.now() - started);
			scanStats.count++;
			scanStats.total_ms += took;
			scanStats.slowest_ms = Math.max(scanStats.slowest_ms, took);
		}, interval);
		func();
		pageWatchers++;
		if (watchedRoots.has(rootNode)) {
			watchedRoots.get(rootNode).push(func);
			return;
		}
		const scans = [func];
		watchedRoots.set(rootNode, scans);
		new MutationObserver((records) => {
			if (records.some(isSiteChange)) scans.forEach((scan) => scan());
		}).observe(rootNode, {
			subtree: true,
			childList: true,
			attributes: true,
			attributeOldValue: true,
			characterData: false,
		});
	}

	// watchForChanges() for every element matching the CSS selector.
	function watchAllForChanges(rootSelector, callback, interval = 500) {
		for (const root of document.querySelectorAll(rootSelector)) {
			watchForChanges(root, callback, interval);
		}
	}

	// The elements matching the CSS selector that no scan has handled yet. The
	// debug report gets how many match in all, under `rule` (see noteRule).
	function newItems(rule, selector) {
		const all = document.querySelectorAll(selector);
		noteRule(rule, all.length);
		return [...all].filter((element) => !element.classList.contains("bh_already_processed"));
	}

	// Logs failures of a lookup-and-mark chain instead of losing them.
	function logFailure(where) {
		return (error) => recordError(where, error);
	}

	//////////////////////////////////////////////////
	// Regular expressions

	// Emulates the "x" flag for RegExp.
	// It's also known as "verbose" flag, as it allows whitespace and comments inside the regex.
	// It will probably break if the original string contains "$".
	function reX(reString) {
		const raw = reString.raw[0];
		let s = raw;
		// Removing comments.
		s = s.replace(/(?<!\\)\/\/.*$/gm, "");
		// Removing all whitespace.
		s = s.replace(/[ \t\r\n]+/g, "");
		return new RegExp(s);
	}

	const reApp = reX`
		( /app/ | /apps/ | appid= )
		(?<id>[0-9]+)
		\b
	`;
	const reSub = reX`
		( /sub/ | /subs/ )
		(?<id>[0-9]+)
		\b
	`;

	// The Steam game or package a string names, as a match: {type: "app" or
	// "sub", id}, or null when it names neither.
	function steamMatchIn(s) {
		const {app, sub} = parseStringForSteamId(s);
		return app ? {type: "app", id: app} : sub ? {type: "sub", id: sub} : null;
	}

	// Parses a string and tries to extract the app id or the sub id.
	function parseStringForSteamId(s) {
		const matchApp = reApp.exec(s);
		const matchSub = reSub.exec(s);

		if (matchApp && matchSub) {
			console.warn("The string matched both app id and sub id. This is likely a mistake.", s, matchApp, matchSub);
		}

		return {
			app: Number(matchApp?.groups.id ?? 0),
			sub: Number(matchSub?.groups.id ?? 0),
		};
	}

	//////////////////////////////////////////////////
	// Debug log and state (shown by the bug button in the panel)

	const debugLog = {
		max_entries: 300,
		entries: [],
		// category: "steam", "lookup", "site", "redeem" or "error"
		add(category, message) {
			this.entries.push({time: new Date(), category, message});
			if (this.entries.length > this.max_entries) this.entries.shift();
			const text = `BH ${category}: ${message}`;
			if (category === "error") console.error(text); else console.info(text);
		},
		count(category) {
			return this.entries.filter((e) => e.category === category).length;
		},
	};

	const debugState = {
		site_handler: "",
		steam_fetch: "not fetched on this page (saved data used)",
		url_at_start: location.href,
		started_ms: Math.round(performance.now()),   // ms since the page started loading
		visibility_at_start: document.visibilityState,
		first_mark_ms: null,
		fetch_hook: "not used on this site",
		fanatical_data_fallback: "not needed",
		panel_put_back: 0,
	};

	// Call whenever an item gets marked; records how long the first one took.
	function noteMarked() {
		if (debugState.first_mark_ms === null) {
			debugState.first_mark_ms = Math.round(performance.now());
			debugLog.add("site", `first item marked ${debugState.first_mark_ms} ms after the page started loading`);
		}
	}

	//////////////////////////////////////////////////
	// Errors
	//
	// Every error the script catches goes through recordError(), which keeps a
	// cleaned copy for the debug report. Nothing that identifies the user goes
	// in: web addresses lose their query and #part, extension addresses (they
	// carry a per-browser ID) and local file paths are replaced, and stack
	// frames outside this script become "[other code]". This script's own
	// frames keep only the function name and the line, never an address.

	const maxErrorRecords = 20;
	const errorRecords = [];

	// One line of a stack trace, as Chromium ("    at name (location:1:2)") or
	// Firefox ("name@location:1:2") writes it. Returns {name, location, line,
	// column}, or null for a line that isn't a frame.
	function frameParts(line) {
		const chromium = line.match(/^\s*at\s+(?:(.+?)\s+\()?(.+):(\d+):(\d+)\)?\s*$/);
		if (chromium) return {name: chromium[1] ?? "", location: chromium[2], line: chromium[3], column: chromium[4]};
		const firefox = line.match(/^(.*?)@(.+):(\d+):(\d+)\s*$/);
		if (firefox) return {name: firefox[1], location: firefox[2], line: firefox[3], column: firefox[4]};
		return null;
	}

	// Where this script's own code is, as stack traces name it. Read once from a
	// stack made here; "" when the browser gives no readable stack, and then
	// every frame counts as other code.
	const ownScriptLocation = String(new Error().stack ?? "").split("\n").map(frameParts).find(Boolean)?.location ?? "";

	// Removes what could identify the user from text that goes into the report.
	function cleanText(text) {
		return String(text)
			.replace(/\b[a-z-]+-extension:\/\/[^\s)'"]*/gi, "[extension]")
			.replace(/\bfile:\/\/[^\s)'"]*/gi, "[file]")
			.replace(/\b[A-Z]:\\[^\s)'"]*/g, "[file]")
			.replace(/\b(https?:\/\/[^\s?#)'"]*)[?#][^\s)'"]*/gi, "$1");
	}

	// The frames of a stack trace, innermost first: this script's own frames
	// as "name:line:column", runs of anything else as one "[other code]".
	function cleanStack(stack) {
		const frames = [];
		for (const line of String(stack ?? "").split("\n")) {
			const frame = frameParts(line);
			if (!frame) continue;
			const own = ownScriptLocation !== "" && frame.location === ownScriptLocation;
			const text = own ? `${cleanText(frame.name) || "(anonymous)"}:${frame.line}:${frame.column}` : "[other code]";
			if (text === "[other code]" && frames[frames.length - 1] === text) continue;
			frames.push(text);
		}
		return frames;
	}

	// Records an error the script caught while doing `task`, then carries on.
	// The same error from the same task is counted, not stored again, so a scan
	// that fails every 2 seconds doesn't flood the report. Never throws.
	function recordError(task, error) {
		try {
			const kind = error?.name && error.name !== "Error" ? `${error.name}: ` : "";
			const text = kind + cleanText(error?.message ?? error ?? "unknown error").slice(0, 300);
			const existing = errorRecords.find((record) => record.task === task && record.text === text);
			if (existing) {
				existing.count++;
				return;
			}
			const frames = cleanStack(error?.stack);
			if (errorRecords.length < maxErrorRecords) {
				errorRecords.push({time: new Date(), task, text, frames, count: 1});
			}
			const where = frames.find((frame) => frame !== "[other code]");
			debugLog.add("error", `${task}: ${text}${where ? ` (at ${where})` : ""}`);
			// The panel shows that something went wrong; an error in the panel
			// itself doesn't ask the panel to redraw, which could fail again.
			if (!task.includes("panel")) schedulePanelUpdate();
		} catch {
			debugLog.add("error", `${task}: an error happened, and recording it failed too`);
		}
	}

	// Wraps a function that runs on its own later (an event listener, a timer,
	// a hook on the page) so an error in it is recorded and goes no further:
	// never into the site's own code or its error reporting. A promise it
	// returns is watched the same way.
	function guard(task, fn) {
		return function(...args) {
			try {
				const result = fn.apply(this, args);
				if (result && typeof result.then === "function") {
					result.then(undefined, (error) => recordError(task, error));
				}
				return result;
			} catch (error) {
				recordError(task, error);
				return undefined;
			}
		};
	}

	//////////////////////////////////////////////////
	// What happened on this page, for the debug view

	// Every item the script looked at: its name on the page, where its Steam
	// data came from, and the lookup result (null when nothing matched).
	const pageItems = [];

	function itemKey(item) {
		return `${item.name}\n${item.source}\n${item.match ? `${item.match.type} ${item.match.id ?? item.match.members?.length}` : "miss"}`;
	}

	// The same item seen again (a site redrawing its cards) is listed once. An
	// item whose lookup failed (match {type: "failed"}) and was tried again is
	// listed with its latest result.
	function recordItem(name, source, match) {
		const item = {name: String(name ?? "").trim().slice(0, 120) || "(no name)", source, match};
		const failedBefore = pageItems.findIndex((other) => other.match?.type === "failed" && other.name === item.name && other.source === source);
		if (failedBefore !== -1) {
			recordedItems.delete(itemKey(pageItems[failedBefore]));
			pageItems.splice(failedBefore, 1);
		}
		const key = itemKey(item);
		if (recordedItems.has(key)) return;
		recordedItems.add(key);
		pageItems.push(item);
		schedulePanelUpdate();
	}
	const recordedItems = new Set();

	// Requests made on this page, by where they went.
	const requestCounts = {steam_search: 0, steam_app_details: 0, steam_package_details: 0, fanatical: 0, saved: 0, most_at_once: 0, too_many: 0, retried: 0};

	// How many items each site rule found on its latest scan. A rule that
	// suddenly finds 0 usually means the site changed its layout.
	const ruleCounts = new Map();

	function noteRule(rule, found) {
		ruleCounts.set(rule, found);
	}

	const scanStats = {count: 0, total_ms: 0, slowest_ms: 0};

	// The state of one item as shown in the debug view: a marking class (for
	// the colored dot) and a short description.
	function itemState(match) {
		if (!match) return {css: "miss", text: "no match"};
		if (match.type === "failed") return {css: "miss", text: "lookup failed (Steam didn't answer)"};
		if (match.type === "pack") {
			const state = packState(match.members);
			return {css: state.css, text: state.label || `pack of ${match.members.length}, none owned`};
		}
		const css = classForMatch(match);
		const words = {bh_owned: "owned", bh_wished: "wishlisted", bh_ignored: "ignored", bh_partial: match.edition ? "game owned, edition not on Steam" : "edition not owned, game owned"};
		return {css, text: `${words[css] ?? "not owned"}, ${match.type} ${match.id}` + (match.base ? ` (game ${match.base})` : "") + (match.edition && css !== "bh_partial" ? " (edition of this game)" : "")};
	}

	//////////////////////////////////////////////////
	// Steam library data (owned, wishlisted, ignored), saved for 24 hours

	const steamDataKey = "bh_profile_data";
	const steamDataTimeKey = "bh_profile_time";
	const steamDataMaxAge = 60 * 60 * 24;  // 24 hours
	// A Steam request that hasn't answered by then counts as failed.
	const steamRequestTimeoutMs = 20000;
	// Set when Steam answered with no games at all: signed out of the Steam
	// store in this browser (see refreshSteamData).
	let steamLooksSignedOut = false;
	let steamSets = null;

	function saveSteamData(data) {
		steamSets = null;
		data.rgCurations = {};
		data.rgCurators = {};
		data.rgCuratorsIgnored = [];
		data.rgRecommendedApps = [];
		data.rgRecommendedTags = [];
		GM_setValue(steamDataKey, data);
		GM_setValue(steamDataTimeKey, getUnixTimestamp());
	}

	function steamDataAge() {
		const now = getUnixTimestamp();
		const cached = GM_getValue(steamDataTimeKey, 0);
		if (!cached) {
			return "";
		}
		return humanReadableSecondsAmount(now - cached);
	}

	function isSteamDataOld() {
		const now = getUnixTimestamp();
		const cached = GM_getValue(steamDataTimeKey, 0);
		return now - cached > steamDataMaxAge;
	}

	// The JSON a request answered with; some managers hand it over as text.
	// undefined when there's none to read (or no response at all).
	function responseJson(response) {
		const json = response?.response;
		if (json && typeof json !== "string") return json;
		try {
			return JSON.parse(response?.responseText ?? "");
		} catch {
			return undefined;
		}
	}

	function fetchSteamData() {
		return new Promise((resolve, reject) => {
			function handleError(response) {
				debugState.steam_fetch = `failed: HTTP ${response?.status ?? "none"} ${response?.statusText ?? ""}`.trim();
				debugLog.add("error", `Steam profile data request ${debugState.steam_fetch}`);
				reject();
			}

			GM_xmlhttpRequest({
				method: "GET",
				url: "https://store.steampowered.com/dynamicstore/userdata/?t=" + getUnixTimestamp(),
				responseType: "json",
				timeout: steamRequestTimeoutMs,
				onload: function(response) {
					if (response.status !== 200) {
						handleError(response);
						return;
					}
					resolve(responseJson(response));
				},
				onerror: handleError,
				onabort: function() {
					debugState.steam_fetch = "aborted";
					debugLog.add("error", "Steam profile data request aborted");
					reject();
				},
				ontimeout: function() {
					debugState.steam_fetch = `timed out after ${steamRequestTimeoutMs / 1000} s`;
					debugLog.add("error", `Steam profile data request ${debugState.steam_fetch}`);
					reject();
				},
			});
		});
	}

	// Signed out of the Steam store, Steam still answers, with every list empty
	// (checked 2026-11-01). Saving that would replace the library with nothing,
	// so an answer with no owned games or packages is never saved: the saved
	// data stays and the panel asks to sign in. Fresh data re-marks the page.
	function refreshSteamData() {
		return fetchSteamData().then((data) => {
			const owned = data?.rgOwnedApps?.length ?? 0;
			const packages = data?.rgOwnedPackages?.length ?? 0;
			const time = new Date().toLocaleTimeString();
			if (!owned && !packages) {
				steamLooksSignedOut = true;
				debugState.steam_fetch = `Steam answered with no games at ${time}: probably signed out of the Steam store in this browser; saved data kept`;
				debugLog.add("error", "Steam answered with no owned games or packages, which usually means you're signed out at store.steampowered.com in this browser. Your saved Steam data was kept.");
				return;
			}
			steamLooksSignedOut = false;
			debugState.steam_fetch = `ok at ${time}: ${owned} owned apps`;
			debugLog.add("steam", `profile data fetched: ${owned} owned apps, ${packages} owned packages, ${data?.rgWishlist?.length ?? 0} wishlisted`);
			saveSteamData(data);
			remarkPage();
		});
	}

	// fetchSteamData logs its own request failures and rejects without an
	// error; anything else that goes wrong while refreshing is recorded.
	function steamRefreshFailed(error) {
		if (error) recordError("Steam data refresh", error);
	}

	function refreshSteamDataIfOld() {
		if (isSteamDataOld()) {
			return refreshSteamData();
		} else {
			return Promise.resolve();
		}
	}

	function getSteamSets() {
		if (!steamSets) {
			const data = GM_getValue(steamDataKey, {});
			steamSets = {
				ignoredPackages: new Set(data.rgIgnoredPackages),
				ownedApps: new Set(data.rgOwnedApps),
				ownedPackages: new Set(data.rgOwnedPackages),
				wishlist: new Set(data.rgWishlist),
				ignoredApps: new Set(Object.keys(data.rgIgnoredApps ?? {}).map((key) => Number(key))),
			};
		}
		return steamSets;
	}

	// Steam's store doesn't publish its limits; others measured roughly 200
	// requests in 5 minutes per address, and kept sending after "too many
	// requests" (HTTP 429) got them blocked. So lookups wait in line, a few at a
	// time (the "Requests at once" setting), and all of them stop for a minute
	// after a 429.
	const steamPauseMs = 60 * 1000;
	const steamQueue = [];
	let steamActive = 0;
	let steamPausedUntil = 0;

	// GET from store.steampowered.com. Resolves to the response, or null on a
	// network/HTTP error or during a pause (so the caller knows not to cache a miss).
	function steamGet(url, responseType) {
		if (url.includes("/search/suggest") || url.includes("/search/results")) requestCounts.steam_search++;
		else if (url.includes("/api/appdetails")) requestCounts.steam_app_details++;
		else if (url.includes("/api/packagedetails")) requestCounts.steam_package_details++;
		return new Promise((resolve) => {
			steamQueue.push({url, responseType, resolve});
			runSteamQueue();
		});
	}

	function runSteamQueue() {
		const limit = Number(getSetting("steam_requests")) || 4;
		while (steamActive < limit && steamQueue.length) {
			const {url, responseType, resolve} = steamQueue.shift();
			if (Date.now() < steamPausedUntil) {
				resolve(null);
				continue;
			}
			steamActive++;
			requestCounts.most_at_once = Math.max(requestCounts.most_at_once, steamActive);
			const done = (response) => {
				steamActive--;
				resolve(response);
				runSteamQueue();
			};
			GM_xmlhttpRequest({
				method: "GET",
				url: url,
				responseType: responseType,
				timeout: steamRequestTimeoutMs,
				onload: (response) => {
					if (response.status === 429) pauseSteamRequests();
					done(response.status === 200 ? response : null);
				},
				onerror: () => done(null),
				onabort: () => done(null),
				ontimeout: () => done(null),
			});
		}
	}

	function pauseSteamRequests() {
		requestCounts.too_many++;
		if (Date.now() < steamPausedUntil) return;
		steamPausedUntil = Date.now() + steamPauseMs;
		debugLog.add("steam", "Steam answered \"too many requests\"; Steam lookups paused for 1 minute. Nothing looked up meanwhile is saved as a miss.");
	}

	//////////////////////////////////////////////////
	// Optional Steam Web API key (prepared, NOT used yet)
	//
	// Nothing in the script needs a key today. This only stores one so future
	// features can use it. Rules for when it does get used:
	//   - Only send it to https://api.steampowered.com (add
	//     "@connect api.steampowered.com" to the header at that point).
	//   - Never log it, never put it in the debug report, never send it anywhere else.
	//   - Every feature must still work without a key.

	const steamApi = {
		storage_name: "bh_steam_api_key",
		// Filled in by future API calls; shown in the debug report's Steam API section.
		stats: {requests: 0, failures: 0, last_request: "", last_error: ""},
		// Future API calls should report through this (never pass the key in `what`).
		noteRequest(what, ok, error) {
			this.stats.requests++;
			this.stats.last_request = `${new Date().toLocaleTimeString()} ${what}`;
			if (!ok) {
				this.stats.failures++;
				this.stats.last_error = `${new Date().toLocaleTimeString()} ${what}: ${error ?? "failed"}`;
			}
			debugLog.add(ok ? "api" : "error", `Steam API ${what}${ok ? "" : ": " + (error ?? "failed")}`);
		},
		getKey() {
			return String(GM_getValue(this.storage_name, "") || "");
		},
		// Steam Web API keys are 32 hexadecimal characters.
		isValidFormat(key) {
			return /^[0-9A-F]{32}$/i.test(key);
		},
		setKey(key) {
			GM_setValue(this.storage_name, String(key).trim());
		},
		clearKey() {
			GM_setValue(this.storage_name, "");
		},
	};

	//////////////////////////////////////////////////
	// Title matching (sites without Steam IDs: Humble Bundle, itch.io)

	// Makes store titles comparable: "F.E.A.R. 2: Project Origin™" and
	// "FEAR 2 - Project Origin" both become "fear 2 project origin".
	function normalizeTitle(title) {
		return title
			.replace(/[™®©]/g, "")               // before NFKD, which turns ™ into "TM"
			.normalize("NFKD")
			.replace(/[\u0300-\u036f]/g, "")    // accents
			.replace(/&/g, " and ")
			.toLowerCase()
			.replace(/['’.]/g, "")               // F.E.A.R. -> fear, Assassin's -> assassins
			.replace(/[^a-z0-9]+/g, " ")          // other punctuation -> space
			.replace(/\bgoty\b/g, "game of the year")
			.trim();
	}

	// Greek letters used as words, e.g. METAL GEAR SOLID Δ, NINJA GAIDEN Σ.
	const greekLetterNames = {
		"α": "alpha", "β": "beta", "γ": "gamma", "δ": "delta", "ε": "epsilon",
		"ζ": "zeta", "η": "eta", "θ": "theta", "λ": "lambda", "μ": "mu",
		"π": "pi", "σ": "sigma", "ς": "sigma", "τ": "tau", "φ": "phi",
		"χ": "chi", "ψ": "psi", "ω": "omega",
	};
	function spellGreek(title) {
		return title.replace(/[\u0370-\u03ff]/g, (ch) => {
			const name = greekLetterNames[ch.toLowerCase()];
			return name ? " " + name + " " : ch;
		});
	}

	// Bracketed extras on either side: "[Early Access]", and Steam's "Cursed
	// Castilla (Maldita Castilla EX)" for a store's "Cursed Castilla".
	function removeBrackets(title) {
		return title.replace(/\[[^\]]*\]/g, " ").replace(/\([^)]*\)/g, " ");
	}

	// Roman numerals as whole words, never the first word ("X-COM", "V Rising").
	const romanNumerals = {
		"ii": "2", "iii": "3", "iv": "4", "v": "5", "vi": "6", "vii": "7", "viii": "8",
		"ix": "9", "x": "10", "xi": "11", "xii": "12", "xiii": "13", "xiv": "14", "xv": "15",
	};
	function romanToDigits(normalized) {
		return normalized.split(" ").map((word, i) => (i > 0 && romanNumerals[word]) || word).join(" ");
	}

	// A title's comparison key without bracketed extras, with Greek letters
	// spelled out and Roman numerals as digits.
	function digitsKey(title) {
		return romanToDigits(normalizeTitle(removeBrackets(spellGreek(title))));
	}

	// Trailing edition words, removed only as the last attempt.
	const editionSuffix = /(\s+(definitive|ultimate|complete|deluxe|special|enhanced|anniversary|gold|premium|standard|digital deluxe|game of the year|goty|collectors|directors cut)(\s+edition)?|\s+(edition|remastered|remaster|hd|goty|se))+$/;
	function removeEdition(normalized) {
		return normalized.replace(editionSuffix, "").trim();
	}

	// The same words in any order, without "a", "an" and "the", with numbers
	// as digits: "Kingdom Hearts 1.5 + 2.5 HD ReMIX" is Steam's "KINGDOM
	// HEARTS -HD 1.5+2.5 ReMIX-", "Total War Saga: TROY" is "A Total War Saga:
	// TROY", "The Walking Dead Season 2" is "The Walking Dead: Season Two".
	const numberWords = {
		one: "1", two: "2", three: "3", four: "4", five: "5", six: "6",
		seven: "7", eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12",
	};
	function wordSetKey(title) {
		const words = digitsKey(title).replace(/\s+edition$/, "").split(" ");
		return words.map((word) => numberWords[word] ?? word).filter((word) => word && !["a", "an", "the"].includes(word)).sort().join(" ");
	}

	// Each attempt turns a raw title into a comparison key. Attempts run in
	// order and only the first one that finds exactly one Steam result wins.
	// Leaving out only a final "edition" comes before leaving out every edition
	// word: "…SNAKE EATER DIGITAL DELUXE" is Steam's "…SNAKE EATER Digital
	// Deluxe Edition", not its "…SNAKE EATER", though all edition words left
	// out, the two are the same.
	const titleMatchAttempts = [
		(t) => normalizeTitle(t),
		(t) => normalizeTitle(spellGreek(t)),
		(t) => normalizeTitle(removeBrackets(spellGreek(t))),
		digitsKey,
		(t) => digitsKey(t).replace(/\s+edition$/, ""),
		wordSetKey,
		(t) => removeEdition(digitsKey(t)),
	];

	// A store title without the edition at its end, as written, for searching:
	// Steam's search finds nothing for "NBA 2K27 Deluxe Edition" but finds
	// "NBA 2K27". Leaves out edition words at the end ("Digital Deluxe",
	// "GOTY"), with or without "Edition"; failing that, a named edition after
	// the last " - " or ":" ("Tales of ARISE - Beyond the Dawn Edition").
	// Returns the title unchanged when it has none.
	function withoutEditionWords(title) {
		const words = title.replace(/(\s*[:\-–—]?\s*\b(digital|super|deluxe|definitive|ultimate|complete|special|enhanced|anniversary|gold|premium|standard|collector'?s|director'?s cut|game of the year|goty)\b)+(\s+edition)?\s*$/i, "").trim();
		if (words && words !== title.trim()) return words;
		return title.replace(/(\s*:\s+|\s+[-–—]\s+)[^:\-–—]*\bedition\s*$/i, "").trim() || title;
	}

	// Packages are editions, so a package is never matched by leaving the
	// edition words out: "Marvel's Spider-Man 2 - Digital Deluxe Edition" isn't
	// the package "Marvel's Spider-Man 2".
	const packageMatchAttempts = titleMatchAttempts.slice(0, -1);

	// The edition at the end of a title, as a comparison key: "Evil Genius 2:
	// World Domination Deluxe Edition" and "Evil Genius 2 Deluxe Edition" both
	// give "deluxe". "Digital" is left out, as stores drop it ("STARFIELD -
	// Premium Edition" is Steam's "Starfield Digital Premium Edition"). ""
	// when the title has none.
	function editionKey(title) {
		const rest = title.trim().slice(withoutEditionWords(title).length);
		return normalizeTitle(rest).replace(/(^| )edition$/, "").replace(/^digital /, "").trim();
	}

	// "Standard Edition" is the plain game.
	function withoutStandardEdition(title) {
		return title.replace(/[\s:\-–—]*\bstandard(\s+edition)?\s*$/i, "").trim() || title;
	}

	// candidates: [{appid, title}] from one Steam search. Returns an appid or 0.
	function pickSteamMatch(title, candidates, attempts = titleMatchAttempts) {
		for (const [i, makeKey] of attempts.entries()) {
			const key = makeKey(title);
			if (!key) continue;
			const ids = new Set(candidates.filter((c) => makeKey(c.title) === key).map((c) => c.appid));
			if (ids.size === 1) return [...ids][0];
			// Exact normalized match keeps the old "first result" behavior; later,
			// looser attempts never guess between several different games.
			if (i === 0 && ids.size > 1) return candidates.find((c) => makeKey(c.title) === key).appid;
		}
		// Non-Latin titles normalize to "", so compare those as written.
		const plain = title.trim().toLowerCase();
		return candidates.find((c) => c.title.trim().toLowerCase() === plain)?.appid ?? 0;
	}

	// Title lookups are saved between visits. Matches are kept 30 days and misses
	// 1 day. Changing savedLookupsVersion discards everything (e.g. after the
	// matching rules change, so old misses get another chance).
	// Every tab running the script shares the same saved lookups, so each change
	// reads the stored copy first and changes only its own entries; writing back
	// a copy read earlier would undo what other tabs saved or cleared since.
	const savedLookupsKey = "bh_title_cache";
	const savedLookupsVersion = 8;
	const savedMatchDays = 30;
	const savedMissDays = 1;
	let savedLookups = null;

	function readSavedLookups() {
		const stored = GM_getValue(savedLookupsKey, null);
		const entries = (stored && stored.version === savedLookupsVersion && stored.entries) ? stored.entries : {};
		const now = getUnixTimestamp();
		for (const [key, entry] of Object.entries(entries)) {
			const maxAge = (entry?.days ?? (entry?.match ? savedMatchDays : savedMissDays)) * 86400;
			if (!entry || !(now - entry.time <= maxAge)) delete entries[key];
			// Editions saved before 3.0.115 lack their game's DLC list (see
			// classForMatch): looked up again.
			else if ((entry.match?.edition || entry.match?.base) && !entry.match.dlc) delete entries[key];
		}
		return entries;
	}

	function loadSavedLookups() {
		savedLookups ??= readSavedLookups();
		return savedLookups;
	}

	function writeSavedLookups(entries) {
		savedLookups = entries;
		GM_setValue(savedLookupsKey, {version: savedLookupsVersion, entries});
	}

	// Saves the Steam lists and the saved lookups as a JSON file in the
	// browser's downloads, for a test setup to load. Never the API key,
	// settings or region.
	function exportSteamData() {
		const data = {
			exported: new Date().toISOString(),
			scriptVersion: GM_info.script.version,
			steamData: GM_getValue(steamDataKey, null),
			steamDataTime: GM_getValue(steamDataTimeKey, 0),
			savedLookups: {version: savedLookupsVersion, entries: readSavedLookups()},
		};
		const url = URL.createObjectURL(new Blob([JSON.stringify(data)], {type: "application/json"}));
		const link = document.createElement("a");
		link.href = url;
		link.download = `bundle-helper-steam-data-${data.exported.slice(0, 10)}.json`;
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 10000);
		debugLog.add("settings", `Steam data exported: ${data.steamData?.rgOwnedApps?.length ?? 0} owned apps, ${Object.keys(data.savedLookups.entries).length} saved lookups`);
	}

	function saveLookup(key, entry) {
		const entries = readSavedLookups();
		entries[key] = entry;
		writeSavedLookups(entries);
	}

	function clearSavedMisses() {
		const entries = readSavedLookups();
		let removed = 0;
		for (const [key, entry] of Object.entries(entries)) {
			if (!entry.match) { delete entries[key]; removed++; }
		}
		writeSavedLookups(entries);
		return removed;
	}

	function clearSavedLookups() {
		writeSavedLookups({});
	}

	const pendingLookups = new Map();

	// Steam's search suggestions (games only). Resolves to [{appid, title}] or null on error.
	// Cleans a store name for Steam's searches, which find nothing when the
	// term contains "+", " - " or brackets ("DOOM + DOOM II", "Dungeons - The
	// Dark Lord", "DOOM (2016)") but find the game without them. The full title
	// is still what's matched.
	function searchTerm(name) {
		return name
			.replace(/\([^)]*\)/g, " ")
			.replace(/\s*\+\s*/g, " ")
			.replace(/\s+[-–—]\s+/g, " ")
			.replace(/\s+/g, " ")
			.trim();
	}

	// The store's full search, used when the quick search's few results may
	// have pushed an exact name out ("Mystical" behind "Mystical Map" and four
	// others). Resolves to [{appid, title}] for games, or null on error.
	async function searchSteamStore(term) {
		const response = await steamGet("https://store.steampowered.com/search/results/?term=" + encodeURIComponent(searchTerm(term)) + "&json=1&cc=US&l=english", "json");
		if (!response) return null;
		const json = responseJson(response);
		if (json === undefined) return null;
		const decode = (text) => new DOMParser().parseFromString(text, "text/html").documentElement.textContent;
		const candidates = [];
		for (const item of json?.items ?? []) {
			const appid = Number(String(item.logo ?? "").match(/\/apps\/(\d+)\//)?.[1]);
			if (appid && item.name) candidates.push({appid, title: decode(item.name)});
		}
		return candidates;
	}

	async function searchSteamApps(term) {
		term = searchTerm(term);
		const response = await steamGet("https://store.steampowered.com/search/suggest?term=" + encodeURIComponent(term) + "&f=games&cc=US&realm=1&l=english");
		if (!response) return null;
		const doc = new DOMParser().parseFromString(response.responseText, "text/html");
		const candidates = [];
		for (const result of doc.querySelectorAll("a[data-ds-appid]")) {
			const appid = Number((result.dataset.dsAppid ?? "").split(",")[0]);
			const resultTitle = result.querySelector(".match_name")?.textContent?.trim() ?? "";
			if (appid && resultTitle) candidates.push({appid, title: resultTitle});
		}
		return candidates;
	}

	// The packages a game is sold in, e.g. F.E.A.R. (app 21090) is sold as
	// "FEAR: Ultimate Shooter Edition" (package 4384) and "FEAR Collection" (12357).
	// Resolves to [{appid: packageid, title}] or null on error; the list's
	// `dlc` holds the game's DLC app IDs.
	async function getSteamPackages(appid) {
		// "basic,packages,package_groups" is the combination verified to return the
		// package list; asking for package_groups alone returns an empty list.
		const response = await steamGet("https://store.steampowered.com/api/appdetails?appids=" + appid + "&filters=basic,packages,package_groups&cc=us&l=english", "json");
		if (!response) return null;
		const details = responseJson(response)?.[appid];
		if (!details?.success) {
			debugLog.add("lookup", `app details for ${appid}: Steam answered success=${details?.success ?? "missing"}`);
		}
		const packages = [];
		for (const group of details?.data?.package_groups ?? []) {
			for (const sub of group.subs ?? []) {
				// option_text looks like "FEAR: Ultimate Shooter Edition - $9.99"
				const name = String(sub.option_text ?? "").replace(/<[^>]*>/g, "").replace(/\s+-\s+[^-]*(\d|free)[^-]*$/i, "").trim();
				if (sub.packageid && name) packages.push({appid: Number(sub.packageid), title: name});
			}
		}
		packages.dlc = (details?.data?.dlc ?? []).map(Number).filter(Boolean);
		return packages;
	}

	// Thrown by a title lookup that couldn't be finished (Steam didn't answer,
	// or lookups are paused), so it isn't taken for "no match": nothing is
	// saved, and the item is looked up again (see lookupDidFail).
	const lookupFailed = new Error("Steam lookup failed");

	// Finds the Steam game, or failing that the Steam package, for a store title.
	// Resolves to {result, cacheable}, where result is {type: "app"|"sub", id}
	// or null for no match. Throws lookupFailed when a request failed and
	// nothing was found.
	async function lookupTitle(title) {
		let hadError = false;

		const log = (...args) => debugLog.add("lookup", JSON.stringify(title) + " " + args.map((a) => typeof a === "string" ? a : JSON.stringify(a)).join(" "));
		const candidates = await searchSteamApps(title);
		if (candidates === null) { log("Steam search failed (network or HTTP error, or lookups are paused), will be tried again"); throw lookupFailed; }
		log("search results:", candidates.map((c) => `${c.appid} ${c.title}`));
		const appid = pickSteamMatch(title, candidates);
		if (appid) { log("matched game", appid); return {result: {type: "app", id: appid}, cacheable: true}; }
		// The quick search lists only a handful of results; when it's full, the
		// exact name may be further down, so ask the full search too. Also when
		// it finds next to nothing: it gives up on some names ("Pocket Mirror ~
		// GoldenerTraum": none) that the full search finds, and the full search
		// lists the game behind an edition ("Sonic Origins Plus": only the DLC
		// quickly, "Sonic Origins" in full) for the package step below.
		let fullResults = [];
		if (candidates.length >= 5 || candidates.length < 2) {
			const more = await searchSteamStore(title);
			log("full search results:", more === null ? "ERROR" : more.slice(0, 10).map((c) => `${c.appid} ${c.title}`));
			if (more === null) hadError = true;
			else {
				const found = pickSteamMatch(title, more);
				if (found) { log("matched game", found); return {result: {type: "app", id: found}, cacheable: true}; }
				fullResults = more.slice(0, 10);
			}
		}

		// Package fallback: compilations and editions sold as Steam packages.
		// Search the part before ":" or " - " ("FEAR"), or else the title
		// without its edition ("NBA 2K27"), then check the packages of games
		// whose name starts the store title.
		const base = title.split(/:|\s[-–—]\s/)[0].trim();
		const plain = withoutEditionWords(title);
		const wanted = normalizeTitle(spellGreek(title));
		const games = [];
		const candidatesSeen = [];
		const addGames = (list) => {
			candidatesSeen.push(...list);
			for (const c of list) {
				const key = normalizeTitle(spellGreek(c.title));
				if (key && (wanted === key || wanted.startsWith(key + " ")) && !games.includes(c.appid)) games.push(c.appid);
			}
		};
		addGames(candidates);
		if (!games.length) addGames(fullResults);
		const searchedCount = candidatesSeen.length;
		if (!games.length && base && normalizeTitle(base) !== normalizeTitle(title)) {
			const more = await searchSteamApps(base);
			log("package fallback, searched", JSON.stringify(base), "->", more === null ? "ERROR" : more.map((c) => `${c.appid} ${c.title}`));
			if (more === null) hadError = true;
			else addGames(more);
		}
		if (!games.length && plain !== title && normalizeTitle(plain) !== normalizeTitle(base)) {
			const more = await searchSteamApps(plain);
			log("package fallback, searched without the edition", JSON.stringify(plain), "->", more === null ? "ERROR" : more.map((c) => `${c.appid} ${c.title}`));
			if (more === null) hadError = true;
			else addGames(more);
		}
		// Steam's search can't find "FEAR" but finds "F.E.A.R.". For a single
		// all-caps word (FEAR, STALKER, QUBE), also try it spelled with dots.
		if (!games.length && /^[A-Z]{2,8}$/.test(base)) {
			const dottedTerm = base.split("").join(".") + ".";
			const dotted = await searchSteamApps(dottedTerm);
			log("package fallback, searched", JSON.stringify(dottedTerm), "->", dotted === null ? "ERROR" : dotted.map((c) => `${c.appid} ${c.title}`));
			if (dotted === null) hadError = true;
			else addGames(dotted);
		}
		// The shorter searches can list the game itself: "Tomb Raider GOTY
		// Edition" finds nothing, "Tomb Raider" lists "Tomb Raider Game of the
		// Year". Never by leaving the edition words out: "Borderlands 3 Ultimate
		// Edition" isn't the plain "Borderlands 3" (that's the package step's).
		if (candidatesSeen.length > searchedCount) {
			const game = pickSteamMatch(title, candidatesSeen.slice(searchedCount), packageMatchAttempts);
			if (game) { log("matched game from a shorter search", game); return {result: {type: "app", id: game}, cacheable: true}; }
		}
		log("games whose name starts the title:", games);
		const packageTitle = withoutStandardEdition(title.trim());
		// Each game's DLC, kept with an edition's match: owning the game and
		// all its DLC is owning any edition of it (classForMatch).
		const dlcOf = new Map();
		for (const game of games.slice(0, 2)) {
			const packages = await getSteamPackages(game);
			log("packages of", game, "->", packages === null ? "ERROR" : packages.map((p) => `${p.appid} ${p.title}`));
			if (packages === null) { hadError = true; continue; }
			dlcOf.set(game, packages.dlc);
			let packageid = pickSteamMatch(packageTitle, packages, packageMatchAttempts);
			// The same edition under Steam's own name for the game: the store's
			// "Evil Genius 2: World Domination Deluxe Edition" is Steam's "Evil
			// Genius 2 Deluxe Edition". Only when exactly one package has it.
			const wantedEdition = editionKey(packageTitle);
			if (!packageid && wantedEdition) {
				const sameEdition = packages.filter((p) => editionKey(p.title) === wantedEdition);
				if (sameEdition.length === 1) packageid = sameEdition[0].appid;
			}
			// The game is kept with the package: owning the game but not this
			// edition marks it partly owned.
			if (packageid) { log("matched package", packageid, "of game", game); return {result: {type: "sub", id: packageid, base: game, dlc: packages.dlc}, cacheable: true}; }
		}
		// A store's own edition of a game ("Paradise Killer: Perfect 25 Edition",
		// "Marvel's Spider-Man 2 - Digital Deluxe Edition") that Steam doesn't
		// sell under that name, as long as the name before ":" or " - ", or the
		// name without its edition, is exactly that game's. Owning the game marks
		// it partly owned (the edition's extras can't be checked); a "Standard
		// Edition" is the game itself.
		if (!hadError && (/\bedition$/i.test(title.trim()) || plain !== title)) {
			const keys = [base, plain].map((name) => normalizeTitle(spellGreek(name)));
			const game = candidatesSeen.find((c) => keys.includes(normalizeTitle(spellGreek(c.title))));
			const standard = packageTitle !== title.trim();
			if (game && standard) { log("standard edition of game", game.appid); return {result: {type: "app", id: game.appid}, cacheable: true}; }
			if (game) {
				const dlc = dlcOf.get(game.appid) ?? (await getSteamPackages(game.appid))?.dlc;
				if (dlc) { log("edition of game", game.appid, "DLC", dlc); return {result: {type: "app", id: game.appid, edition: true, dlc}, cacheable: true}; }
				hadError = true;
			}
		}
		if (hadError) { log("no match, but a request failed: not saved, will be tried again"); throw lookupFailed; }
		log("no match (saved as a miss for 1 day)");
		return {result: null, cacheable: true};
	}

	// Resolves to {type: "app"|"sub", id} or null.
	// Runs a lookup once and saves its result between visits (matches for 30
	// days, misses for 1 day, or `days` when given). lookup() resolves to
	// {result, cacheable, days}, where days is optional and applies to that
	// result; results from failed requests aren't saved. Identical
	// lookups running at the same time share one request.
	function cachedLookup(key, description, lookup, days) {
		// Another tab may have saved this since the page loaded.
		const justLoaded = !savedLookups;
		if (!loadSavedLookups()[key] && !justLoaded) savedLookups = readSavedLookups();
		const saved = savedLookups[key];
		if (saved) {
			requestCounts.saved++;
			debugLog.add("lookup", `${description} saved result: ${describeMatch(saved.match)}`);
			return Promise.resolve(saved.match);
		}
		if (pendingLookups.has(key)) return pendingLookups.get(key);

		const running = lookup().then(({result, cacheable, days: resultDays}) => {
			if (cacheable) {
				const entry = {match: result, time: getUnixTimestamp()};
				if (days ?? resultDays) entry.days = days ?? resultDays;
				saveLookup(key, entry);
			}
			return result;
		}).finally(() => pendingLookups.delete(key));
		pendingLookups.set(key, running);
		return running;
	}

	function describeMatch(match) {
		if (!match) return "miss";
		if (match.type === "pack") return `pack of ${match.members.length}`;
		return `${match.type} ${match.id}`;
	}

	// Looks up one Steam game or package by its exact title.
	function resolveTitle(title) {
		const key = normalizeTitle(spellGreek(title)) || title.trim().toLowerCase();
		if (!key) return Promise.resolve(null);
		return cachedLookup(key, JSON.stringify(title), () => lookupTitle(title));
	}

	// Looks up a store's product name. When the name isn't a Steam game or
	// package but joins several games with " + " ("Game One + Game Two"), each
	// part is looked up and the result is a pack. Parts that aren't found count
	// as not owned.
	async function resolveName(name) {
		const match = await resolveTitle(name);
		if (match) return match;
		// Stores add the year to tell a remake from the original: "DOOM (2016)"
		// is Steam's "DOOM".
		const withoutYear = name.replace(/\s*\((19|20)\d\d\)/, "").trim();
		if (withoutYear !== name.trim()) {
			const found = await resolveTitle(withoutYear);
			if (found) return found;
		}
		// Two names for one game: "Resident Evil Village / Resident Evil 8".
		if (/\s\/\s/.test(name)) {
			for (const alternative of name.split(/\s+\/\s+/).map((part) => part.trim()).filter(Boolean)) {
				const found = await resolveTitle(alternative);
				if (found) return found;
			}
		}
		// Likewise "Remake": a store's "Dead Space Remake" is Steam's "Dead Space".
		const withoutRemake = name.replace(/\s*[(-]?\s*remake\)?\s*$/i, "").trim();
		if (withoutRemake && withoutRemake !== name.trim()) {
			const found = await resolveTitle(withoutRemake);
			if (found) return found;
		}
		// "X and Y Bundle" too ("Homeworld Remastered Collection and Deserts of
		// Kharak Bundle"); "and" and "&" only in a name ending in "Bundle" or
		// "Pack", so "Dungeons & Dragons" stays whole.
		let parts = name.split(/\s+\+\s+/);
		if (parts.length < 2 && /\s(bundle|pack)$/i.test(name.trim())) parts = name.trim().replace(/\s+(bundle|pack)$/i, "").split(/\s+(?:and|&)\s+/i);
		parts = parts.map((part) => part.trim()).filter(Boolean);
		if (parts.length < 2) return null;
		const matches = await Promise.all(parts.map((part) => resolveTitle(part)));
		if (!matches.some(Boolean)) return null;
		const members = matches.map((found, i) => ({...(found ?? {type: "unknown", id: 0}), name: parts[i]}));
		return {type: "pack", members};
	}

	// A game on a store's key page (an order, a library) is one you bought, so
	// when its name isn't found as it's written, a near name is taken: a store
	// can drop a word ("Like a Dragon: Pirate in Hawaii" is Steam's "Like a
	// Dragon: Pirate Yakuza in Hawaii") or the game a DLC is for ("The Bad Seed
	// DLC" is "Dead Cells: The Bad Seed"). The Steam title must hold all the
	// name's words in order, with at most two more; the one with the fewest
	// more, if no other has as few. Never used for listings, where it could
	// mark the wrong game.
	async function resolveOwnedName(name) {
		const match = await resolveName(name);
		if (match) return match;
		const plain = name.replace(/\s+dlc\s*$/i, "").trim();
		const wanted = normalizeTitle(spellGreek(plain)).split(" ").filter(Boolean);
		if (wanted.length < 2) return null;
		return cachedLookup("near " + wanted.join(" "), `near name for ${JSON.stringify(name)}`, async () => {
			const quick = await searchSteamApps(plain);
			const full = await searchSteamStore(plain);
			if (quick === null && full === null) throw lookupFailed;
			const holdsInOrder = (words) => {
				let at = 0;
				for (const word of words) if (word === wanted[at]) at++;
				return at === wanted.length;
			};
			const near = new Map();
			for (const c of [...(quick ?? []), ...(full ?? [])]) {
				const words = normalizeTitle(spellGreek(c.title)).split(" ").filter(Boolean);
				const more = words.length - wanted.length;
				if (more >= 1 && more <= 2 && holdsInOrder(words)) near.set(c.appid, {more, title: c.title});
			}
			const fewest = Math.min(...[...near.values()].map((c) => c.more));
			const best = [...near.entries()].filter(([, c]) => c.more === fewest);
			debugLog.add("lookup", `near name for ${JSON.stringify(name)}: ${[...near.entries()].map(([id, c]) => `${id} ${c.title}`).join(", ") || "none"}`);
			if (best.length !== 1) return {result: null, cacheable: quick !== null && full !== null};
			return {result: {type: "app", id: best[0][0]}, cacheable: true};
		});
	}

	// How often each element's lookup was tried again after failing.
	const lookupRetries = new WeakMap();
	const maxLookupRetries = 3;

	// A lookup that couldn't be finished: the item is listed as failed, and a
	// little later (after the pause, when Steam said "too many requests") its
	// element counts as new again, so the next page scan looks it up once more.
	// Each element gets a few tries.
	function lookupDidFail(element, name, source) {
		recordItem(name, source, {type: "failed"});
		const tries = lookupRetries.get(element) ?? 0;
		if (tries >= maxLookupRetries) return;
		lookupRetries.set(element, tries + 1);
		const wait = Math.max(15000, steamPausedUntil - Date.now() + 2000);
		setTimeout(guard("lookup retry", () => {
			requestCounts.retried++;
			element.classList.remove("bh_already_processed");
		}), wait);
	}

	// Ends a lookup-and-mark chain for `element`: a failed lookup is tried
	// again, anything else is recorded as an error.
	function onLookupError(element, name, source) {
		return (error) => {
			if (error === lookupFailed) lookupDidFail(element, name, source);
			else recordError(`${source}: ${JSON.stringify(name)}`, error);
		};
	}

	// For sites that only have a name: looks it up on Steam, lists it in the
	// debug view with `source` saying where the name came from, and when it's
	// found, calls mark(match) to mark `element` the site's way.
	function lookUpAndMark(element, name, source, mark) {
		resolveName(name).then((match) => {
			recordItem(name, source, match);
			if (match) mark(match);
			else {
				// Unmatched: only the filter's "Wishlist only" hides it.
				element.classList.add("bh_nomatch");
				filterCard(element);
			}
		}).catch(onLookupError(element, name, source));
	}

	//////////////////////////////////////////////////
	// Store products and packs
	//
	// A product, as a site describes it:
	//   name:     the store's name for it
	//   steam:    {type: "app" or "sub", id} from the store's own data, or null
	//   contents: null, or a function (nested) that resolves to the pack made of
	//             the products inside it (see packFromContents), or null when it
	//             lists none
	//   dlc:      Steam app IDs of the game's DLC, from the store's own data, or []

	// A store can label a game's ID as a package ID: Fanatical sells Resident
	// Evil 5 Gold Edition as package 21690, but 21690 is the game and Steam has
	// no such package. A package that isn't owned or ignored is checked on Steam
	// once; when Steam has no such package but has a game with that ID, the game
	// is used.
	function needsSteamIdCheck(steam) {
		return steam.type === "sub" && getClassForSubId(Number(steam.id)) === "";
	}

	async function checkStoreSteamId(steam) {
		const id = Number(steam.id);
		const given = {type: steam.type === "sub" ? "sub" : "app", id};
		if (!needsSteamIdCheck(steam)) return given;
		const checked = await cachedLookup(`package-check:${id}`, `Package ${id}`, async () => {
			const exists = async (url) => {
				const response = await steamGet(url, "json");
				return response ? Boolean(responseJson(response)?.[id]?.success) : null;
			};
			const isPackage = await exists(`https://store.steampowered.com/api/packagedetails?packageids=${id}&cc=us`);
			if (isPackage === null) return {result: null, cacheable: false};
			if (isPackage) return {result: given, cacheable: true};
			const isGame = await exists(`https://store.steampowered.com/api/appdetails?appids=${id}&filters=basic&cc=us`);
			if (isGame === null) return {result: null, cacheable: false};
			debugLog.add("lookup", `Package ${id}: ${isGame ? `no such package on Steam, using game ${id}` : "not found on Steam as a package or a game"}`);
			return {result: isGame ? {type: "app", id} : given, cacheable: true};
		});
		return checked ?? given;
	}

	// A product's own Steam ID (checked when needed), or else the pack its
	// contents make, or else the game its DLC belongs to, or else a lookup by its
	// name.
	async function resolveProduct(product, nested = false) {
		if (product.steam?.id) {
			return checkStoreSteamId(product.steam);
		}
		if (product.contents) {
			const pack = await product.contents(nested);
			if (pack) return pack;
		}
		if (product.dlc?.length) {
			const game = await baseGameOfDlc(product.dlc[0]);
			if (game) return game;
		}
		return product.name ? resolveName(product.name) : null;
	}

	// A store can list an edition with no Steam ID but with its DLC: Fanatical's
	// Resident Evil 6 Complete lists only DLC IDs. Steam's details for a DLC name
	// the full game it belongs to (DLC 232570 -> game 221040, Resident Evil 6),
	// so the edition is that game. Resolves to {type: "app", id} or null.
	function baseGameOfDlc(dlcId) {
		const id = Number(dlcId);
		return cachedLookup(`dlc-base:${id}`, `DLC ${id}`, async () => {
			const response = await steamGet(`https://store.steampowered.com/api/appdetails?appids=${id}&filters=basic&cc=us`, "json");
			if (!response) return {result: null, cacheable: false};
			const details = responseJson(response)?.[id];
			const game = Number(details?.data?.fullgame?.appid);
			if (!details?.success || details.data.type !== "dlc" || !game) {
				debugLog.add("lookup", `DLC ${id}: Steam names no full game`);
				return {result: null, cacheable: true};
			}
			debugLog.add("lookup", `DLC ${id}: belongs to game ${game}`);
			return {result: {type: "app", id: game}, cacheable: true};
		});
	}

	// Turns the products inside a product into a pack. One with a Steam ID is a
	// member; one without is resolved like any product, so a compilation inside
	// adds its games. Only one level of products inside products is followed.
	// Members that can't be found count as not owned. Resolves to a pack, or
	// null when there are no products.
	async function packFromContents(products, nested) {
		const members = [];
		for (const product of products) {
			members.push(...await packMembersFor(product, nested));
		}
		return members.length ? {type: "pack", members} : null;
	}

	async function packMembersFor(product, nested) {
		const name = product.name ?? "";
		if (product.steam?.id) {
			return [{...await checkStoreSteamId(product.steam), name}];
		}
		const found = nested ? null : await resolveProduct(product, true);
		if (found?.type === "pack") return found.members;
		if (found) return [{...found, name}];
		return [{type: "unknown", id: 0, name}];
	}

	function countMissingMembers(pack) {
		return pack ? pack.members.filter((member) => member.type === "unknown").length : 0;
	}

	// A pack with a member that wasn't found is saved for a day, like a miss,
	// so it gets another chance soon.
	function packSaveDays(pack) {
		return countMissingMembers(pack) ? savedMissDays : undefined;
	}

	//////////////////////////////////////////////////
	// Marking functions

	function getClassForAppId(app) {
		if (!app) return "";
		const sets = getSteamSets();
		if (sets.ownedApps.has(app)) return "bh_owned";
		if (sets.wishlist.has(app)) return "bh_wished";
		if (sets.ignoredApps.has(app)) return "bh_ignored";
		return "";
	}

	function getClassForSubId(sub) {
		if (!sub) return "";
		const sets = getSteamSets();
		if (sets.ownedPackages.has(sub)) return "bh_owned";
		if (sets.ignoredPackages.has(sub)) return "bh_ignored";
		return "";
	}

	// Create a new <a> link element to the appropriate Steam URL.
	function steamUrl(appOrSub, id) {
		return `https://store.steampowered.com/${appOrSub}/${id}`;
	}

	// Clicking opens the Steam page in a background tab, like a middle-click,
	// so the store page keeps focus.
	function openInBackgroundTab(link, task) {
		link.addEventListener("click", guard(task, (ev) => {
			ev.stopPropagation();
			if (!getSetting("background_tabs")) return;   // follow the link normally
			ev.preventDefault();
			GM_openInTab(link.href, {active: false});
		}));
	}

	function createSteamLink(appOrSub, id) {
		const a = createSteamButton(steamUrl(appOrSub, id));
		openInBackgroundTab(a, "Steam button");
		return a;
	}

	// The Steam button for a pack opens a list of the games inside (see
	// openPackMenu). Middle-click still opens the first game, from the href.
	function createPackButton(members) {
		const first = members.find((member) => member.type === "app" || member.type === "sub");
		const a = createSteamButton(first ? steamUrl(first.type, first.id) : "https://store.steampowered.com/");
		a.title = "Games in this pack";
		a.addEventListener("click", guard("pack button", (ev) => {
			ev.preventDefault();
			ev.stopPropagation();
			openPackMenu(a, members);
		}));
		return a;
	}

	// The Steam icon as a picture, not inline SVG: color add-ons (Dark Reader)
	// repaint inline SVG on the page, which made the button pale, but leave
	// pictures alone. Based on https://github.com/edent/SuperTinyIcons (steam.svg).
	const steamIconUrl = "data:image/svg+xml," + encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#fff">' +
		'<path d="m0 0H512V512H0" fill="#171a21"/>' +
		'<path d="m183 280 41 28 27 41 87-62-94-96"/>' +
		'<circle cx="325" cy="191" r="74" fill="none" stroke="#fff" stroke-width="33"/>' +
		'<ellipse cx="191" cy="340" fill="none" rx="56" ry="56" stroke="#fff" stroke-width="33"/>' +
		"</svg>");

	function createSteamButton(url) {
		const a = document.createElement("a");
		a.href = url;
		a.className = "bh_steamlink";
		a.title = "Open on Steam";
		const icon = document.createElement("img");
		icon.src = steamIconUrl;
		icon.alt = "Steam";
		a.append(icon);
		return a;
	}

	//////////////////////////////////////////////////
	// Pack menu: the games inside a pack, each with its state and a link

	let shownPackMenu = null;

	function closePackMenu() {
		shownPackMenu?.remove();
		shownPackMenu = null;
	}

	// Clicks outside the menu, Esc and scrolling close it.
	document.addEventListener("click", guard("pack menu", (ev) => {
		if (shownPackMenu && !shownPackMenu.contains(ev.target)) closePackMenu();
	}), true);
	document.addEventListener("keydown", guard("pack menu", (ev) => {
		if (ev.key === "Escape") closePackMenu();
	}));
	window.addEventListener("scroll", guard("pack menu", closePackMenu), {passive: true});

	const packMemberStates = {
		bh_owned: {text: "OWNED", css: "owned"},
		bh_wished: {text: "WISHLIST", css: "wished"},
		bh_ignored: {text: "IGNORED", css: "ignored"},
	};

	function openPackMenu(button, members) {
		const wasOpenHere = shownPackMenu?.bh_button === button;
		closePackMenu();
		if (wasOpenHere) return;

		const menu = document.createElement("bh-pack-menu");
		menu.bh_button = button;
		const head = document.createElement("bh-pack-head");
		head.textContent = `${members.length} GAMES IN THIS PACK`;
		menu.append(head);

		for (const member of members) {
			const found = member.type === "app" || member.type === "sub";
			const row = document.createElement(found ? "a" : "bh-pack-row");
			row.className = "bh_pack_row";
			const state = found ? packMemberStates[classForMatch(member)] : null;
			const dot = document.createElement("bh-pack-dot");
			dot.className = state?.css ?? "none";
			const name = document.createElement("bh-pack-name");
			name.textContent = member.name || (found ? `Steam ${member.type} ${member.id}` : "Unknown game");
			const tag = document.createElement("bh-pack-tag");
			tag.className = state?.css ?? "";
			tag.textContent = found ? (state?.text ?? "") : "NOT FOUND";
			row.append(dot, name, tag);
			if (found) {
				row.href = steamUrl(member.type, member.id);
				// The click stops there, so the menu stays open.
				openInBackgroundTab(row, "pack menu link");
			}
			menu.append(row);
		}

		document.body.append(menu);
		shownPackMenu = menu;

		// Below the button, or above it when there's no room; inside the window.
		const at = button.getBoundingClientRect();
		const size = menu.getBoundingClientRect();
		const margin = 8;
		let top = at.bottom + 4;
		if (top + size.height > window.innerHeight - margin) top = Math.max(margin, at.top - size.height - 4);
		const left = Math.min(Math.max(margin, at.left), window.innerWidth - size.width - margin);
		menu.style.top = `${top}px`;
		menu.style.left = `${left}px`;
	}

	// Turns an element into a card: adds the frame and label, which CSS shows
	// only while the card (or the item around it) is marked. Safe to call more
	// than once.
	function makeCard(card) {
		if (getComputedStyle(card).position === "static") {
			card.style.position = "relative";
		}
		card.classList.add("bh_card");
		if (card.querySelector(":scope > bh-label")) return;
		card.append(document.createElement("bh-label"), document.createElement("bh-frame"));
	}

	// A pack is several Steam games sold as one product (a store's 2-in-1, a
	// collection). match: {type: "pack", members: [{type: "app" or "sub", id}, ...]}.
	// Returns the class and label for the pack as a whole:
	//   owns all        -> owned, "OWNED 7/7"
	//   owns some       -> partial, "OWNED 3/7", plus " · WISH 2" if any are wishlisted
	//   owns none, some wishlisted -> wished (dashed frame), "WISHLIST 2/7"
	//   all ignored     -> ignored, "IGNORED 7/7"
	//   a whole bundle on a list of bundles (`bundle`), none of the above
	//                   -> a grey "OWNED 0/7" band, no frame (bh_none)
	function packState(members, bundle = false) {
		const total = members.length;
		const count = (css) => members.filter((member) => classForMatch(member) === css).length;
		const owned = count("bh_owned");
		const wished = count("bh_wished");
		const ignored = count("bh_ignored");
		if (total && owned === total) return {css: "bh_owned", label: `OWNED ${owned}/${total}`};
		if (owned) return {css: "bh_partial", label: `OWNED ${owned}/${total}` + (wished ? ` · WISH ${wished}` : "")};
		if (wished) return {css: "bh_wished", label: `WISHLIST ${wished}/${total}`};
		if (total && ignored === total) return {css: "bh_ignored", label: `IGNORED ${ignored}/${total}`};
		if (bundle && total) return {css: "bh_none", label: `OWNED 0/${total}`};
		return {css: "", label: ""};
	}

	// A whole bundle on a list of bundles (Fanatical's, Humble's), as a pack
	// of its games for packState, each game counted once: Fanatical lists a
	// game again in every tier that has it.
	function asBundle(match) {
		if (!match) return null;
		const seen = new Set();
		const members = (match.type === "pack" ? match.members : [match]).filter((member) => {
			const key = member.type === "unknown" ? `?${member.name}` : `${member.type}:${member.id}`;
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		});
		return {type: "pack", members, bundle: true};
	}

	// An edition found by name (a Steam package of a game, match.base) that
	// isn't owned, while its game is, is partly owned: "STARFIELD - Premium
	// Edition" when you own STARFIELD. Unless you own all the game's DLC too
	// (match.dlc): then you have all an edition can hold ("Teenage Mutant Ninja
	// Turtles: Shredder's Revenge - Ultimate Edition" redeemed from a key,
	// whose package isn't the store's).
	function classForMatch(match) {
		const ownsEveryDlc = () => Array.isArray(match.dlc) && match.dlc.every((app) => getClassForAppId(app) === "bh_owned");
		if (match.type === "app") {
			const css = getClassForAppId(match.id);
			return match.edition && css === "bh_owned" && !ownsEveryDlc() ? "bh_partial" : css;
		}
		if (match.type === "sub") {
			const css = getClassForSubId(match.id);
			if (css !== "bh_owned" && match.base && getClassForAppId(match.base) === "bh_owned") return ownsEveryDlc() ? "bh_owned" : "bh_partial";
			return css;
		}
		return "";
	}

	const markingClasses = ["bh_owned", "bh_wished", "bh_ignored", "bh_partial", "bh_pack", "bh_none"];

	// The lookup result each marked element was marked from, so its marking can
	// be applied again when fresh Steam data arrives. A WeakMap, so nothing is
	// added to the page and removed elements are forgotten.
	const markedMatches = new WeakMap();

	// Marks an element from a lookup result (a Steam game, package or pack) and
	// adds a Steam button through addLink(link), which places it for the site.
	// A pack's button opens the list of games inside.
	function markMatch(element, match, addLink) {
		applyMarking(element, match);
		if (addLink && !element.querySelector(".bh_steamlink")) {
			addLink(match.type === "pack" ? createPackButton(match.members) : createSteamLink(match.type, match.id));
		}
	}

	// The marking classes (and a pack's label) for a lookup result, from the
	// Steam data saved now.
	function applyMarking(element, match) {
		markedMatches.set(element, match);
		element.classList.remove(...markingClasses, "bh_has_wish");
		element.classList.add("bh_checked");
		element.style.removeProperty("--bh-label");
		let css;
		if (match.type === "pack") {
			const state = packState(match.members, match.bundle);
			css = state.css;
			if (css) {
				element.classList.add("bh_pack");
				element.style.setProperty("--bh-label", JSON.stringify(state.label));
			}
			if (match.members.some((member) => classForMatch(member) === "bh_wished")) element.classList.add("bh_has_wish");
		} else {
			css = classForMatch(match);
		}
		if (css) {
			element.classList.add(css);
			noteMarked();
		}
		filterCard(element);
		// A site's work after marking (Fanatical's pick-and-mix sorting): the
		// page watchers skip the script's own changes, so they'd miss it.
		// Once, shortly after a run of markings.
		if (afterMarking.length && !afterMarkingSoon) afterMarkingSoon = setTimeout(guard("after marking", () => { afterMarkingSoon = null; afterMarking.forEach((task) => task()); }), 300);
	}
	const afterMarking = [];
	let afterMarkingSoon = null;

	// Bundle and collection pages: wishlisted games first, owned ones last,
	// the rest between them in the site's order. Each card's box (the one
	// the filter hides) gets a CSS order inside its own list, so each tier
	// is sorted on its own and nothing is moved in the page. A list that
	// isn't a flex or grid layout can't be sorted that way and is left as
	// it is, and so are carousels. Not on listings and search results (Brad,
	// 2026-12-29: they "might play badly", as filtering did at first).
	// Not before the page has loaded: a React page (Humble, Digiphile) that
	// finds its markup changed while taking it over throws error #418.
	function sortBundleCards(cardSelector) {
		if (document.readyState !== "complete") return;
		// Each list's layout is read once, not for every card in it.
		const sortable = new Map();
		for (const card of document.querySelectorAll(cardSelector)) {
			const box = filterBox(card);
			const list = box.parentElement;
			if (box.closest(carouselSelector) || !list) continue;
			if (!sortable.has(list)) sortable.set(list, /flex|grid/.test(getComputedStyle(list).display));
			if (sortable.get(list)) setSortOrder(box, card);
		}
	}

	// Gives `box` the CSS order for `card`'s marking (the card's own, or of
	// something inside it): wishlisted 1, owned 3, anything else 2.
	function setSortOrder(box, card) {
		const has = (css) => card?.classList.contains(css) || card?.querySelector(`.${css}`);
		const order = has("bh_wished") ? "1" : has("bh_owned") ? "3" : "2";
		if (box.style.order !== order) box.style.order = order;
	}

	// A site's bundle cards, sorted as the page changes and as they're marked.
	function sortBundlesOf(cardSelector) {
		const sort = () => sortBundleCards(cardSelector);
		watchAllForChanges("body", sort, 1000);
		afterMarking.push(sort);
		if (document.readyState !== "complete") window.addEventListener("load", guard("bundle sort", sort), {once: true});
	}

	//////////////////////////////////////////////////
	// Filter (setting "Cards to show"): hides listing cards by their marking.
	// Only cards are hidden (an element with the frame and label, or a key
	// shop card), never a link in text or a product page's own game. The
	// hidden box is the card, or the wrappers around it that hold nothing
	// else (Fanatical's grid column), so the grid closes up instead of
	// leaving holes. Cards are checked again whenever their marking changes.

	const filterCardSelector = ".bh_card, .bh_keyshop_card";
	// Slide tracks of the common carousel libraries (Owl, Swiper, Slick,
	// Splide, Glide, Bootstrap, Embla, Keen).
	const carouselSelector = ".owl-stage, .swiper-wrapper, .slick-track, .splide__list, .glide__slides, .carousel-inner, .embla__container, .keen-slider";
	// A marked item holding exactly one framed cover is a card too (Humble's
	// frame is on the cover, deeper inside the card); never a whole section.
	// An unmatched item never gets a frame, so it counts as a card when it
	// sits in a grid next to marked cards.
	function isFilterableCard(element) {
		if (element.matches(".bh_game_page, .bh_key_item")) return false;
		if (element.matches(filterCardSelector) || element.querySelectorAll(".bh_card").length === 1) return true;
		if (!element.classList.contains("bh_nomatch")) return false;
		const siblings = filterBox(element).parentElement?.children ?? [];
		return [...siblings].some((sibling) => sibling.matches(filterCardSelector) || sibling.querySelector(filterCardSelector));
	}

	function filterBox(element) {
		let box = element;
		for (let i = 0; i < 3; i++) {
			const parent = box.parentElement;
			if (!parent || parent === document.body || parent.children.length !== 1) break;
			box = parent;
		}
		return box;
	}

	// Whether the filter hides anything: a choice other than All, or "Also
	// hide ignored".
	function filterOn() {
		return getSetting("filter") !== "all" || getSetting("filter_ignored") || regionFilterHere();
	}

	function hiddenByChoice(element) {
		const mode = getSetting("filter");
		if (mode === "hide_owned") return element.classList.contains("bh_owned");
		if (mode === "wishlist") return !element.classList.contains("bh_wished") && !element.classList.contains("bh_has_wish");
		return false;
	}

	function shouldHide(element) {
		return hiddenByChoice(element) || (getSetting("filter_ignored") && element.classList.contains("bh_ignored")) || (regionFilterHere() && element.classList.contains("bh_out_of_region"));
	}

	// Unmatched items found before the cards around them were marked, so not
	// yet known to be cards: checked again once, shortly after cards change.
	const unsureItems = new Set();
	let unsureTimer = 0;

	// What the filter did to each item, for the debug view.
	const filterActions = new Map();

	function filterReason(element) {
		const mode = getSetting("filter");
		const state = element.classList.contains("bh_owned") ? "owned" : element.classList.contains("bh_ignored") ? "ignored" : element.classList.contains("bh_nomatch") ? "not found on Steam" : "not owned, not wishlisted";
		if (!hiddenByChoice(element)) return element.classList.contains("bh_out_of_region") && regionFilterHere() ? "out of region (Hide out-of-region keys)" : `${state} (Also hide ignored)`;
		return mode === "wishlist" ? `${state} (Wishlist only)` : `${state} (Hide owned)`;
	}

	// A short name for an item in the debug view.
	function filterItemName(element) {
		const notOwn = (node) => !node.closest(".bh_steamlink, bh-label, bh-frame");
		const named = [...element.querySelectorAll("[class*='name'], [class*='title'], h1, h2, h3, h4")].find((node) => notOwn(node) && node.textContent.trim());
		const image = [...element.querySelectorAll("img[alt]:not([alt=''])")].find(notOwn);
		const text = named?.textContent || image?.alt || [...element.querySelectorAll("a")].find((node) => notOwn(node) && node.textContent.trim())?.textContent || "";
		return text.replace(/\s+/g, " ").trim().slice(0, 80) || "(no name)";
	}

	function filterCard(element) {
		if (filterActions.size > 2000) for (const old of filterActions.keys()) if (!old.isConnected) filterActions.delete(old);
		if (!isFilterableCard(element)) {
			if (element.classList.contains("bh_nomatch")) unsureItems.add(element);
			filterActions.set(element, {action: "not treated as a card, never filtered", why: "", box: ""});
			return;
		}
		unsureItems.delete(element);
		const box = filterBox(element);
		// A carousel places its slides itself, so a removed slide leaves a blank
		// gap: cards in a carousel are never filtered.
		const track = box.closest(carouselSelector);
		const hide = !track && shouldHide(element);
		const css = "bh_filtered";
		filterActions.set(element, {
			action: track ? "in a carousel, left alone" : hide ? "hidden" : "shown",
			why: hide ? filterReason(element) : "",
			box: [box.tagName.toLowerCase(), ...[...box.classList].filter((name) => !name.startsWith("bh_")).slice(0, 2)].join("."),
		});
		if (box.classList.contains(css) !== hide) {
			box.classList.toggle(css, hide);
			schedulePanelUpdate();
			schedulePageFill();
			if (unsureItems.size) {
				clearTimeout(unsureTimer);
				unsureTimer = setTimeout(guard("filter: unmatched items", () => {
					for (const item of [...unsureItems]) {
						if (item.isConnected) filterCard(item);
						else unsureItems.delete(item);
					}
				}), 500);
			}
		}
	}

	function filterAllCards() {
		for (const element of document.querySelectorAll(".bh_checked, .bh_nomatch")) filterCard(element);
		schedulePageFill();
	}

	//////////////////////////////////////////////////
	// Page fill: while the filter hides cards on a paged listing, the next
	// result pages are loaded in a hidden frame on the same site and their
	// cards added to the grid, until it has as many showing as the page
	// started with, or 3 pages were added. The frame runs without the script;
	// the added cards are marked and filtered here like the page's own.
	// Added cards are plain copies: their links work, the shop's own buttons
	// on them (add to cart) don't. A site takes part with an entry here:
	//   grid(doc): the element holding one cell per card, in that document
	//   cell(el):  whether a child of the grid is a card's cell (the grid can
	//              hold paging and the like)
	//   param:     the URL parameter with the page number; first: its first page
	//   lastPage(): the last page number shown in the shop's own paging, if
	//              it shows one; otherwise filling stops at an empty page
	//   fetch:     true to download the page's HTML instead of using a frame
	//              (pages that come ready from the server)
	//   loadMore(): the shop's own "Load More" button, for listings that grow
	//              in place: it's pressed instead, so the new cards are the
	//              shop's own (everything on them works) and nothing is copied
	//   pages:     only on these paths (a regular expression)

	// For shops with generated class names: the element whose children hold
	// the most matches of `selector` (one product link per card) is the grid.
	function busiestParent(doc, selector) {
		const children = new Map();
		for (const match of doc.querySelectorAll(selector)) {
			let child = match;
			for (let i = 0; i < 10 && child.parentElement && child.parentElement !== doc.body; i++) {
				const parent = child.parentElement;
				if (!children.has(parent)) children.set(parent, new Set());
				children.get(parent).add(child);
				child = parent;
			}
		}
		let best = null;
		let most = 3;
		for (const [parent, set] of children) {
			if (set.size > most) { best = parent; most = set.size; }
		}
		return best;
	}

	// The highest page number in the shop's paging links (?param=N).
	function lastPageFromLinks(param) {
		const numbers = [...document.querySelectorAll("a[href]")].map((a) => Number(new URL(a.href, location.href).searchParams.get(param)) || 0);
		return Math.max(0, ...numbers);
	}

	const pageFillSites = {
		"allkeyshop.com": {
			grid: (doc) => doc.querySelector(".grid.grid-view"),
			cell: (el) => Boolean(el.querySelector('a.absolute[href*="/blog/"][href*="/buy-"]')),
			param: "pagenum",
			first: 1,
			lastPage: () => Math.max(0, ...[...document.querySelectorAll("nav button, [class*='pagination' i] button")].map((b) => Number(b.textContent.trim()) || 0)),
		},
		// Class names are generated: the grid is the element holding the most
		// product links (Eneba's handler finds cards from these links too).
		"eneba.com": {
			grid: (doc) => busiestParent(doc, "a[title][href]"),
			cell: (el) => Boolean(el.querySelector("a[title][href]")),
			param: "page",
			first: 1,
			lastPage: () => lastPageFromLinks("page"),
		},
		// GameSeal doesn't allow its pages in a frame, but sends them ready-made.
		"gameseal.com": {
			fetch: true,
			grid: (doc) => doc.querySelector(".cms-listing-row.js-listing-wrapper"),
			cell: (el) => Boolean(el.querySelector(".card.product-box")),
			param: "p",
			first: 1,
			lastPage: () => lastPageFromLinks("p"),
		},
		// The store's search and "view all" lists (/search): 50 cards and a
		// Load More button. Class names are Tailwind utilities, so the grid is
		// the element holding the most marked cards.
		"humblebundle.com": {
			pages: /^\/search/,
			grid: (doc) => busiestParent(doc, ".bh_checked, .bh_nomatch"),
			cell: () => true,
			loadMore: () => [...document.querySelectorAll("button")].find((b) => /^load more$/i.test(b.textContent.trim()) && !b.disabled),
		},
		"fanatical.com": {
			grid: (doc) => doc.querySelector(".ProductListing__grid"),
			cell: (el) => el.matches(".ProductListing__grid__column"),
			param: "page",
			first: 1,
			lastPage: () => Math.max(0, ...[...document.querySelectorAll(".ais-Pagination a, .ais-Pagination button")].map((b) => Number(b.textContent.trim()) || 0)),
		},
		// Class names are generated: the grid is found from a card's name link,
		// as the Kinguin handler finds cards.
		"kinguin.net": {
			grid: (doc) => {
				let card = doc.querySelector('h3 a[href*="/category/"]')?.closest("h3");
				for (let i = 0; i < 5 && card && !card.querySelector("img"); i++) card = card.parentElement;
				return card?.querySelector("img") ? card.parentElement : null;
			},
			cell: (el) => Boolean(el.querySelector('h3 a[href*="/category/"]')),
			param: "page",
			first: 0,
		},
	};
	const pageFillMaxPages = 3;
	let pageFill = {url: "", target: 0, added: 0, cards: 0, running: false, timer: 0};
	// Shops change pages without reloading: a new address takes the added
	// cards out and starts over (watched once a fill was first scheduled).
	let pageFillWatch = 0;

	function schedulePageFill(delay = 1500) {
		if (!pageFillSites[siteHostname()]) return;
		clearTimeout(pageFill.timer);
		pageFill.timer = setTimeout(guard("page fill", fillPage), delay);
		// A new address starts over, whether or not cards were added here: a
		// shop that keeps its cards when it changes pages (Fanatical) gives no
		// other sign of a page to fill.
		pageFillWatch ||= setInterval(guard("page fill: page change", () => {
			if (pageFill.url && location.href !== pageFill.url && !pageFill.running) schedulePageFill(500);
		}), 1000);
	}

	function pageFillGrid(config, doc = document) {
		return doc ? config.grid(doc) : null;
	}

	function pageFillCells(config, grid) {
		return [...grid.children].filter((child) => config.cell(child));
	}

	// Starts over on a new page (the shop changes pages without reloading),
	// and takes out added cards when the filter is switched off.
	function resetPageFill(config, grid) {
		for (const cell of document.querySelectorAll(".bh_fill_added")) cell.remove();
		pageFill = {url: location.href, target: grid ? pageFillCells(config, grid).length : 0, added: 0, cards: 0, running: false, timer: pageFill.timer};
	}

	async function fillPage() {
		const config = pageFillSites[siteHostname()];
		if (config?.pages && !config.pages.test(location.pathname)) return;
		const grid = config && pageFillGrid(config);
		if (!grid || pageFill.running) return;
		if (pageFill.url !== location.href || !filterOn()) {
			const hadAdded = pageFill.added > 0;
			resetPageFill(config, grid);
			if (hadAdded) thePanel?.update();
			if (!filterOn()) return;
		}
		const ownCells = pageFillCells(config, grid);
		const showing = ownCells.filter((cell) => !cell.classList.contains("bh_filtered")).length;
		if (showing >= pageFill.target || pageFill.added >= pageFillMaxPages) return;
		if (config.loadMore) {
			await pressLoadMore(config, grid);
			return;
		}
		const current = Number(new URL(location.href).searchParams.get(config.param)) || config.first;
		const next = current + pageFill.added + 1;
		if (pageFill.ended || (config.lastPage && next > config.lastPage())) return;
		pageFill.running = true;
		try {
			const url = new URL(location.href);
			url.searchParams.set(config.param, String(next));
			const cells = config.fetch ? await fetchPageCells(config, url.href) : await loadPageCells(config, url.href);
			if (pageFill.url !== location.href) return;
			if (!cells.length) {
				pageFill.ended = true;
				debugLog.add("page fill", `page ${next} has no cards: stopped`);
				return;
			}
			for (const cell of cells) cell.classList.add("bh_fill_added");
			// After the last card, so the shop's paging stays at the end.
			const last = pageFillCells(config, grid).at(-1);
			if (last) last.after(...cells);
			else grid.append(...cells);
			// Copied lazy pictures can stay blank: set them again (AllKeyShop),
			// taking the address from data-src and data-srcset where the shop's
			// own lazy loader would have (GameSeal).
			for (const img of cells.flatMap((cell) => [...cell.querySelectorAll("img")])) {
				img.loading = "eager";
				if (img.dataset.srcset) img.setAttribute("srcset", img.dataset.srcset);
				if (img.dataset.src && (!img.getAttribute("src") || img.getAttribute("src").startsWith("data:"))) img.setAttribute("src", img.dataset.src);
				for (const name of ["srcset", "src"]) {
					const value = img.getAttribute(name);
					if (value) { img.removeAttribute(name); img.setAttribute(name, value); }
				}
			}
			pageFill.added++;
			pageFill.cards += cells.length;
			debugLog.add("page fill", `added ${cells.length} cards from page ${next}`);
			thePanel?.update();
		} finally {
			pageFill.running = false;
		}
		// The added cards are looked up and filtered over the next seconds;
		// check again once that has settled.
		schedulePageFill(4000);
	}

	// Listings that grow in place: presses the shop's Load More button and
	// waits (up to 15 seconds) for its new cards. They're the shop's own, so
	// the page's watcher marks them and nothing is copied.
	async function pressLoadMore(config, grid) {
		const button = config.loadMore();
		if (!button || pageFill.ended) return;
		const before = pageFillCells(config, grid).length;
		pageFill.running = true;
		try {
			button.click();
			let after = before;
			for (let i = 0; i < 30 && after <= before; i++) {
				await new Promise((resolve) => setTimeout(resolve, 500));
				after = pageFillCells(config, pageFillGrid(config) ?? grid).length;
			}
			if (pageFill.url !== location.href) return;
			if (after <= before) {
				pageFill.ended = true;
				debugLog.add("page fill", "Load More added no cards: stopped");
				return;
			}
			pageFill.added++;
			pageFill.cards += after - before;
			debugLog.add("page fill", `pressed Load More: ${after - before} cards`);
			thePanel?.update();
		} finally {
			pageFill.running = false;
		}
		schedulePageFill(4000);
	}

	// Shops whose pages come ready from the server (`fetch: true`): the page's
	// HTML is downloaded and read, no frame needed.
	async function fetchPageCells(config, url) {
		try {
			const response = await fetch(url, {credentials: "include"});
			if (!response.ok) return [];
			const doc = new DOMParser().parseFromString(await response.text(), "text/html");
			const grid = pageFillGrid(config, doc);
			return grid ? pageFillCells(config, grid).map((cell) => document.importNode(cell, true)) : [];
		} catch (error) {
			recordError("page fill: next page", error);
			return [];
		}
	}

	// Loads a result page in a hidden frame and returns its card cells once
	// the shop has drawn them (up to 30 seconds).
	function loadPageCells(config, url) {
		return new Promise((resolve) => {
			const frame = document.createElement("iframe");
			frame.name = "bh_fill_frame";
			frame.setAttribute("aria-hidden", "true");
			frame.tabIndex = -1;
			// Inside the window but invisible, behind the page and never
			// clickable: shops that draw pictures as they scroll into view
			// measure that against the window, so an off-screen frame would
			// never get them.
			frame.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;border:0;opacity:0;pointer-events:none;z-index:-2147483647";
			let tries = 0;
			let lastCount = -1;
			// Always resolves and removes the frame, so a failed copy can't
			// leave the fill waiting for good.
			const finish = (cells) => {
				clearInterval(poll);
				let copies = [];
				try {
					copies = cells.map((cell) => document.importNode(cell, true));
				} catch (error) {
					recordError("page fill: copying cards", error);
				}
				frame.remove();
				resolve(copies);
			};
			const poll = setInterval(guard("page fill: frame", () => {
				tries++;
				let cells = [];
				let atBottom = true;
				try {
					const grid = pageFillGrid(config, frame.contentDocument);
					cells = grid ? pageFillCells(config, grid) : [];
					// Some shops draw a card's picture only once it scrolls into
					// view (Eneba): scroll the frame down step by step.
					const win = frame.contentWindow;
					win.scrollBy(0, Math.round(win.innerHeight * 0.8));
					atBottom = win.scrollY + win.innerHeight >= frame.contentDocument.documentElement.scrollHeight - 10;
				} catch {
					cells = [];
				}
				// Done when the count stops changing (the shop has finished
				// drawing) and the frame has been scrolled to the end.
				if (cells.length && cells.length === lastCount && atBottom) finish(cells);
				else if (tries >= 60) finish(cells);
				lastCount = cells.length;
			}), 500);
			frame.src = url;
			document.body.append(frame);
		});
	}

	//////////////////////////////////////////////////
	// Region, currency and state
	//
	// Stores that show another currency or region are switched to the user's,
	// once per tab, the way their own switch would ("Region and currency" in
	// Settings). A choice made in Settings always wins; "From Steam" reads the
	// Steam account's country and currency, every 30 days, from Steam pages
	// the script already talks to. The state comes from Settings, or from an
	// IP lookup (GeoJS) only when that switch is on. Only the codes are
	// saved ("US", "USD", "CA"), never the account or the IP, and the state
	// never goes in a debug report. A store takes part with an entry in
	// regionSites: currency(wanted) switches it and says what it did, returns
	// "" when nothing needs doing, or null while the store's switch isn't on
	// the page yet.

	const regionKey = "bh_region";
	const regionMaxAge = 30 * 86400;
	const regionDefaults = {country: "US", currency: "USD"};

	function savedRegion() {
		const saved = GM_getValue(regionKey, {});
		return saved && typeof saved === "object" ? saved : {};
	}

	function wantedRegion() {
		const saved = savedRegion();
		const pick = (id, fromSaved, fallback) => getSetting(id) !== "auto" ? getSetting(id) : fromSaved || fallback;
		return {
			country: pick("region_country", saved.country, regionDefaults.country),
			currency: pick("region_currency", saved.currency, regionDefaults.currency),
			state: pick("region_state", getSetting("region_ip_lookup") && saved.country === "US" ? saved.state : "", ""),
		};
	}

	// The Steam account's country (in a store page's user info) and currency
	// (in a game's price), when "From Steam" is used and the saved ones are old.
	async function refreshRegionFromSteam() {
		const usesSteam = getSetting("region_country") === "auto" || getSetting("region_currency") === "auto";
		if (!usesSteam || getUnixTimestamp() - (savedRegion().steamTime ?? 0) < regionMaxAge) return;
		const page = await steamGet("https://store.steampowered.com/digitalgiftcards/", "text");
		const country = /country_code(?:&quot;|")\s*:\s*(?:&quot;|")([A-Z]{2})/.exec(page?.responseText ?? "")?.[1];
		const prices = await steamGet("https://store.steampowered.com/api/appdetails?appids=220&filters=price_overview", "json");
		const currency = responseJson(prices)?.["220"]?.data?.price_overview?.currency;
		if (!country && !currency) return;
		GM_setValue(regionKey, {...savedRegion(), country: country ?? savedRegion().country, currency: currency ?? savedRegion().currency, steamTime: getUnixTimestamp()});
		debugLog.add("region", `from Steam: ${country ?? "no country"}, ${currency ?? "no currency"}`);
	}

	// The US state from the IP address: only when the user switched it on.
	// GeoJS (open source, no account) answers with the state's name
	// ("Oregon"), turned into its code here. No cookies go with the request;
	// only the state is kept.
	function refreshStateFromIp() {
		if (!getSetting("region_ip_lookup") || getUnixTimestamp() - (savedRegion().ipTime ?? 0) < regionMaxAge) return Promise.resolve();
		// A failed lookup isn't saved (it's tried again on a later page), but
		// only once per tab, so a service that's down isn't asked on every page.
		try {
			if (sessionStorage.getItem("bh_region_ip_tried")) return Promise.resolve();
			sessionStorage.setItem("bh_region_ip_tried", "1");
		} catch {
			return Promise.resolve();
		}
		return new Promise((resolve) => {
			GM_xmlhttpRequest({
				method: "GET",
				url: "https://get.geojs.io/v1/ip/geo.json",
				anonymous: true,
				responseType: "json",
				timeout: steamRequestTimeoutMs,
				onload: guard("region: IP lookup", (response) => {
					const json = responseJson(response);
					// Only a real answer is saved: a country, and the state when it's the US.
					if (response.status !== 200 || !/^[A-Z]{2}$/.test(json?.country_code ?? "")) {
						debugLog.add("region", `IP lookup failed (HTTP ${response.status}); tried again on a later page`);
						resolve();
						return;
					}
					const state = json.country_code === "US" ? usStates.find(([, stateName]) => stateName === json.region)?.[0] ?? "" : "";
					GM_setValue(regionKey, {...savedRegion(), state, ipTime: getUnixTimestamp()});
					debugLog.add("region", state ? "state looked up from the IP" : "IP lookup: not in the US, no state");
					resolve();
				}),
				onerror: () => resolve(),
				ontimeout: () => resolve(),
			});
		});
	}

	// A store's own setting is changed at most once per tab for each wanted
	// value, so a store that won't keep it can't make the page reload over
	// and over.
	// Stores switched by address (AllKeyShop) are switched again whenever the
	// user lands on another currency's address; only a switch in the last few
	// seconds counts, in case a store ever sends the page straight back.
	const regionAddressGuardMs = 15000;

	function regionSwitchedThisTab(key, perAddress) {
		try {
			const at = Number(sessionStorage.getItem(key));
			if (!at) return false;
			return !perAddress || Date.now() - at < regionAddressGuardMs;
		} catch {
			return true;   // no tab storage: never switch, so it can't loop
		}
	}

	function noteRegionSwitched(key) {
		try { sessionStorage.setItem(key, String(Date.now())); } catch { /* checked above */ }
	}

	const regionSites = {
		// Each currency has its own address (/blog/en-us/… for USD); the
		// current one's link in the currency menu is "#". Any link to another
		// currency's address shows that currency again, so this runs each
		// time the user lands on one (it can't loop: on the wanted currency's
		// page that link is "#").
		"allkeyshop.com": {
			perAddress: true,
			currency({currency}) {
				const link = document.querySelector(`a[data-currency="${currency.toLowerCase()}"]`);
				if (!link) return null;
				const href = link.getAttribute("href");
				if (!href || href === "#") return "";
				location.assign(link.href);
				return `currency ${currency} (its own address)`;
			},
		},
		// The header shows the current currency. The locator form (country and
		// currency radio buttons, labels like "$ | USD" and "United States") only
		// loads when the header's button is opened. It's read from the same
		// address the shop uses (never put in the page), and its fields, the
		// shop's tokens included, are sent where its "Accept" button sends them.
		"gameseal.com": {
			async currency({country, currency}) {
				const shown = document.querySelector(".header-locator-widget-currency")?.textContent.trim();
				if (!shown) return null;
				if (shown === currency) return "";
				const response = await fetch("/gs/locator/configurator", {credentials: "same-origin"});
				if (!response.ok) return null;
				const doc = new DOMParser().parseFromString(await response.text(), "text/html");
				const form = doc.querySelector('form[action="/gs/locator/configure"]');
				if (!form) return null;
				const label = (input) => (input.closest("label")?.textContent ?? input.parentElement?.textContent ?? "").replace(/\s+/g, " ").trim();
				const find = (name, test) => [...form.querySelectorAll(`input[name="${name}"]`)].find((input) => test(label(input)));
				const currencyInput = find("currencyId", (text) => text.endsWith(`| ${currency}`));
				if (!currencyInput) return "";
				const countryName = new Intl.DisplayNames(["en"], {type: "region"}).of(country);
				const countryInput = find("contextCountryId", (text) => text === countryName);
				if (countryInput) countryInput.checked = true;
				currencyInput.checked = true;
				const sent = await fetch(form.getAttribute("action"), {method: "POST", body: new FormData(form), credentials: "same-origin"});
				if (!sent.ok) return "";
				location.reload();
				return `currency ${currency}` + (countryInput ? `, country ${country}` : "");
			},
		},
		// The currency is in a cookie (gamCurrency), read by the server: set it
		// and reload. Checked by hand in a browser Gamivo's Cloudflare check lets
		// through (EUR and back to USD).
		"gamivo.com": {
			currency({currency}) {
				if (new RegExp(`(^|; )gamCurrency=${currency}(;|$)`).test(document.cookie)) return "";
				document.cookie = `gamCurrency=${currency}; path=/; domain=.gamivo.com; max-age=${365 * 86400}; secure; samesite=lax`;
				location.reload();
				return `currency ${currency} (cookie)`;
			},
		},
	};

	async function applyRegion() {
		const site = regionSites[siteHostname()];
		// Out-of-region tags (markRegion) need the country too, on every site
		// that tags them, even with the store switching off.
		if ((!site || !getSetting("region_auto")) && regionTagSites.includes(siteHostname())) await refreshRegionFromSteam();
		if (!site || !getSetting("region_auto")) return;
		await refreshRegionFromSteam();
		await refreshStateFromIp();
		const wanted = wantedRegion();
		const key = `bh_region_currency_${wanted.currency}` + (site.perAddress ? location.pathname : "");
		if (!site.currency || regionSwitchedThisTab(key, site.perAddress)) return;
		// Stores draw their switch late sometimes: a few tries, a second apart.
		for (let attempt = 0; attempt < 5; attempt++) {
			const done = await site.currency(wanted);
			if (done === "") return;
			if (done) {
				noteRegionSwitched(key);
				debugLog.add("region", `switched ${done}`);
				return;
			}
			await new Promise((resolve) => setTimeout(resolve, 1000));
		}
	}

	// After fresh Steam data, every item already handled on the page is marked
	// again: one handled before the data arrived (a first install, cleared
	// data) would otherwise stay unmarked until the page was reloaded.
	function remarkPage() {
		let remarked = 0;
		for (const element of document.querySelectorAll(".bh_already_processed")) {
			const match = markedMatches.get(element);
			if (!match) continue;
			applyMarking(element, match);
			remarked++;
		}
		if (remarked) debugLog.add("steam", `fresh Steam data: marking checked again on ${remarked} items`);
	}

	function markElements({
		rootSelector = "body",
		itemSelector = "a[href*='store.steampowered.com/']",
		itemStringExtractor = (a) => a.href,
		itemNameExtractor = (item) => item.alt || item.title || item.textContent,
		closestSelector = "*",
		addSteamLinkFunc = (item, closest, steamLink) => {},
	}) {
		let itemsFound = 0;
		let itemsWithData = 0;
		let itemsInContainer = 0;
		let itemsAlreadyDone = 0;
		let itemsWithSteamId = 0;
		for (const root of document.querySelectorAll(rootSelector)) {
			for (const item of root.querySelectorAll(itemSelector)) {
				itemsFound++;
				const data = itemStringExtractor(item);
				if (!data) {
					continue;
				}
				itemsWithData++;
				const closest = item.closest(closestSelector);
				if (!closest) {
					continue;
				}
				itemsInContainer++;
				if (closest.classList.contains("bh_already_processed")) {
					itemsAlreadyDone++;
					continue;
				}
				closest.classList.add("bh_already_processed");

				// The extractor gives a Steam address, or a match the site worked out
				// itself (an edition: {type: "app", id, edition: true}).
				const match = typeof data === "object" ? data : steamMatchIn(data);
				if (match) {
					recordItem(itemNameExtractor(item) || (typeof data === "object" ? `${data.type} ${data.id}` : data), "Steam ID on the page", match);
					itemsWithSteamId++;
					applyMarking(closest, match);
					addSteamLinkFunc?.(item, closest, createSteamLink(match.type, match.id));
					// The site's addSteamLinkFunc can be what makes it a card (its
					// frame and label), after the filter first looked at it.
					filterCard(closest);
				}
			}
		}

		noteRule(`${itemSelector} in ${rootSelector}`, itemsFound);
		if (itemsWithSteamId) {
			debugLog.add("site", `${itemSelector} in ${rootSelector}: ${itemsFound} found, ${itemsWithData} with data, ${itemsInContainer} in a container, ${itemsAlreadyDone} already done, ${itemsWithSteamId} newly marked`);
		}
	}

	// For simple static sites that have plain Steam store links in the DOM.
	function markBySteamHref(rootSelector, closestSelector) {
		markElements({
			rootSelector: rootSelector,
			itemSelector: "a[href*='store.steampowered.com/app/'], a[href*='store.steampowered.com/sub/']",
			itemStringExtractor: (a) => a.href,
			closestSelector: closestSelector,
		});
	}

	//////////////////////////////////////////////////
	// Fanatical's product data (used by the fanatical.com handler)

	// There are no visible ids in the DOM on Fanatical.
	// Let's use something unique as the key: the cover image filenames.
	// The values are {steam, name, slug} from Fanatical's own product data.
	const fanaticalCoverMap = new Map();

	function rememberFanaticalProduct(product) {
		if (product.cover && product.steam) {
			fanaticalCoverMap.set(product.cover, {steam: product.steam, name: product.name, slug: product.slug});
		}
	}

	// Products in Fanatical's search answers (the deals page, carousels,
	// recommendations), by cover file name: {name, type, slug}. These answers
	// have no Steam IDs, so such cards are looked up on Steam by name, and
	// by their product data (from the slug) when the name isn't enough.
	const fanaticalListedProducts = new Map();

	function rememberListedProducts(data, depth = 0) {
		if (!data || typeof data !== "object" || depth > 4) return;
		for (const item of Array.isArray(data) ? data : Object.values(data)) {
			if (item?.cover && item.name && item.slug && !item.steam) {
				fanaticalListedProducts.set(item.cover, {name: item.name, type: item.type, slug: item.slug});
			} else {
				rememberListedProducts(item, depth + 1);
			}
		}
	}

	function rememberFanaticalData(jsonData) {
		rememberListedProducts(jsonData);

		// Page: https://www.fanatical.com/en/bundle/batman-arkham-collection
		// AJAX: https://www.fanatical.com/api/products-group/batman-arkham-collection/en
		for (const bundle of jsonData.bundles ?? []) {
			for (const game of bundle.games ?? []) {
				rememberFanaticalProduct(game);
			}
		}

		// Page: https://www.fanatical.com/en/pick-and-mix/build-your-own-bento-bundle
		// AJAX: https://www.fanatical.com/api/pick-and-mix/build-your-own-bento-bundle/en
		for (const game of jsonData.products ?? []) {
			rememberFanaticalProduct(game);
		}

		// Page: https://www.fanatical.com/en/game/the-last-of-us-part-i
		// AJAX: https://www.fanatical.com/api/products-group/the-last-of-us-part-i/en
		rememberFanaticalProduct(jsonData);
	}

	// Set by the Fanatical handler once the page is ready: cards may already
	// be on the page when their data arrives, so it rescans. Before that, the
	// data is only remembered, and the handler's first scan uses it.
	let afterFanaticalData = null;

	// Fanatical's product data, read from the page's own requests. Installed
	// as soon as the script starts, before the page asks for its data.
	// Intercepting fetch() requests.
	// With help from:
	// * https://blog.logrocket.com/intercepting-javascript-fetch-api-requests-responses/
	// * https://stackoverflow.com/a/29293383
	// Using unsafeWindow to access the page's window object:
	// * https://violentmonkey.github.io/api/metadata-block/#inject-into
	// The page always gets its response and its answer exactly as they came,
	// and nothing the script does with them can throw into the page's code:
	// reading the answer is guarded, and a failed answer is left for the
	// page to handle, as it would be without the script.
	function installFanaticalDataHook() {
		const readFanaticalAnswer = guard("Fanatical data hook", (answer) => {
			answer.then(guard("Fanatical data hook", (jsonData) => {
				if (!jsonData) return;
				rememberFanaticalData(jsonData);
				afterFanaticalData?.();
			}), () => {});
		});
		const watchFanaticalResponse = guard("Fanatical data hook", (response) => {
			const originalJson = response.json;
			if (!originalJson) return;
			response.json = function(...args) {
				const answer = originalJson.apply(this, args);
				readFanaticalAnswer(answer);
				return answer;
			};
		});
		const originalFetch = unsafeWindow.fetch;
		debugState.fetch_hook = `installed ${Math.round(performance.now())} ms after the page started loading`;
		unsafeWindow.fetch = async function(...args) {
			const response = await originalFetch(...args);
			watchFanaticalResponse(response);
			return response;
		};
	}

	// A Fanatical product in the shape the shared product code uses (see
	// "Store products and packs"). Its contents come from its own product data.
	function fanaticalProduct(data) {
		return {
			name: data.name ?? "",
			steam: data.steam?.id ? data.steam : null,
			contents: data.slug ? (nested) => lookupFanaticalContents(data.slug, nested) : null,
			dlc: data.steam?.dlc ?? [],
		};
	}

	// A saved lookup (see cachedLookup) made from a Fanatical product's own
	// data, which is asked for the way its page asks (`api`: "products-group"
	// or "pick-and-mix"). useData(data) resolves to the lookup's {result,
	// cacheable, days}; a failed request is never saved.
	function lookupFromFanaticalData(key, api, slug, description, useData) {
		return cachedLookup(`${key}:${slug}`, description, async () => {
			let data;
			try {
				requestCounts.fanatical++;
				const response = await fetch(`/api/${api}/${encodeURIComponent(slug)}/en`);
				if (!response.ok) throw new Error(`HTTP ${response.status}`);
				data = await response.json();
			} catch (error) {
				debugLog.add("lookup", `${description}: request failed (${error}), will retry next visit`);
				return {result: null, cacheable: false};
			}
			return useData(data);
		});
	}

	// The products listed in a Fanatical product's own data (collections,
	// 2-in-1s), as a pack; for a pick-and-mix bundle (`pickAndMix`), its games
	// from its own data (products[]). Resolves to null when it lists none.
	function lookupFanaticalContents(slug, nested = false, pickAndMix = false) {
		const description = `Fanatical ${pickAndMix ? "pick-and-mix" : "product"} ${slug}`;
		return lookupFromFanaticalData(pickAndMix ? "fanatical-pick-and-mix" : "fanatical-contents", pickAndMix ? "pick-and-mix" : "products-group", slug, description, async (data) => {
			// A bundle can list itself among its games (the Van Helsing Anthology,
			// with no Steam ID): looking that one up would wait on this lookup.
			const products = pickAndMix ? data?.products ?? [] : (data?.bundles ?? []).flatMap((bundle) => bundle.games ?? []).filter((game) => game.slug !== slug);
			const pack = await packFromContents(products.map(fanaticalProduct), nested);
			const missing = countMissingMembers(pack);
			debugLog.add("lookup", `${description}: ${pack?.members.length ?? 0} Steam games inside${missing ? `, ${missing} not found` : ""}`);
			return {result: pack, cacheable: true, days: packSaveDays(pack)};
		});
	}

	// A listed Fanatical product's Steam match from its own product data (the
	// request its game page makes): for cards whose name finds nothing on
	// Steam, or only a guessed edition. Fanatical's ID is exact; it often
	// gives an edition the game's own ID ("Borderlands 4 Super Deluxe
	// Edition" = app 1285190), so a name with edition words is marked as an
	// edition of that game. Saved like any lookup; null when it has no match.
	function lookupFanaticalProduct(slug) {
		return lookupFromFanaticalData("fanatical-product", "products-group", slug, `Fanatical product ${slug}`, async (data) => {
			// Its name was already looked up, so only its Steam data counts here.
			let match = await resolveProduct({...fanaticalProduct(data), name: ""});
			// Any "… Edition" counts ("Settlers Edition"), except the standard one.
			const name = (data?.name ?? "").trim();
			const isEdition = name && (withoutEditionWords(name) !== name || /\bedition$/i.test(name)) && withoutStandardEdition(name) === name;
			if (match?.type === "app" && isEdition) match = {...match, edition: true};
			debugLog.add("lookup", `Fanatical product ${slug}: ${match ? `${match.type} ${match.id ?? `of ${match.members?.length}`}${match.edition ? " (edition)" : ""}` : "no Steam data"}`);
			return {result: match, cacheable: true};
		});
	}

	//////////////////////////////////////////////////
	// Key shop names (Eneba, Kinguin, Gamivo, Difmark, GameSeal)
	//
	// Key shops sell keys for every launcher and console under names that add
	// the kind of key, the platform and the region. Keys for other launchers
	// and consoles are matched on Steam too, to show games already owned
	// there. Each function returns the game name, or "" for anything that
	// isn't a game.

	const keyShopKeyType = new RegExp("[\\s-]+(pc[\\s-]+)?(" + [
		"steam", "gog(\\.com)?", "epic games", "ea app", "origin", "ubisoft connect", "uplay",
		"rockstar( games)?( launcher| digital download)?", "battle\\.net", "pc/xbox( live)?", "xbox (one|series x\\|s)", "xbox( live)?",
		"microsoft store", "windows( 10| 11)? store", "official website",
		"psn", "playstation( network)?", "nintendo( eshop)?", "eshop",
	].join("|") + ")[\\s-]+(cd[\\s-]+)?(key|gift|altergift|code)\\b.*$", "i");
	// After a platform in brackets, a plain "Key": "Grand Theft Auto V (Xbox
	// One & Xbox Series X|S) Key UNITED STATES".
	const keyShopBareKey = /[\s-]+(cd[\s-]+)?(key|gift|code)\b.*$/i;
	const keyShopPlatform = /\s*\((pc|mac|linux|windows|pc\/mac|dlc|xbox[^)]*|ps[45][^)]*|playstation[^)]*|nintendo[^)]*|switch[^)]*)\)/gi;

	// Names that end with the kind of key and the region: "HELLDIVERS 2 Steam
	// Key (PC) GLOBAL", "DOOM + DOOM II (PC) GOG Key GLOBAL". "" for accounts,
	// gift cards and anything else without a kind of key (a page heading that
	// isn't a product).
	function keyTypeGameName(title) {
		const cleaned = title.replace(keyShopPlatform, " ").replace(/\s+/g, " ").trim();
		const hadPlatform = cleaned !== title.replace(/\s+/g, " ").trim();
		let name;
		if (keyShopKeyType.test(cleaned)) name = cleaned.replace(keyShopKeyType, "").trim();
		else if (hadPlatform && keyShopBareKey.test(cleaned)) name = cleaned.replace(keyShopBareKey, "").trim();
		else return "";
		// Mystery keys ("1 Random Steam Key") and gift cards aren't a game.
		if (/^(\d+x?\s+)?random(\s+\d+)?$/i.test(name) || /\b(gift card|wallet)\b/i.test(name)) return "";
		return name;
	}

	// Products that aren't one game: mystery and random keys, gift and wallet
	// cards, game currency, subscriptions. "Mystery" and "random" only in the
	// shapes of a mystery product ("3 x Deluxe Mystery", "GOTY Mystery",
	// "Random Steam Key", "Mystery Box", "Football Manager 27 EU or Mystery"),
	// since games use the words too ("Trine 4: … Melody of Mystery", "Lost In
	// Random"). G2A's count their keys at the end: "Grand Random 1 Key",
	// "Random ELITE 5 Keys", "GOTY TIER Random by Gaming4you 5 Keys".
	const mysteryProduct = /\b(mystery|random)\b.*\s\d+\s+keys?\s*$|^\d+\s*x\b|\bor\s+(mystery|random)\b|\b(premium|deluxe|diamond|goty|master|challenger|pro|starter|gold|silver|platinum|ultimate|legendary|epic|elite|vip|aaa|indie)\s+(mystery|random)\b|\b(mystery|random)(\s+(steam|pc))?(\s+cd)?\s+(keys?|box|bundle|games?|pack)\b|^(mystery|random)$/i;
	function isNotAGame(name) {
		return mysteryProduct.test(name) || /\b(gift card|wallet|top-?up|robux|v-bucks|diamonds|game pass|subscription|membership)\b/i.test(name);
	}

	// Regions key shops put in their names. Codes in upper case only and words
	// as written, so "Among Us" or "Russian Fishing" stay as they are.
	const keyShopRegionNames = [
		"GLOBAL", "Global", "WORLDWIDE", "Worldwide", "ROW", "RoW",
		"EU", "EUROPE", "Europe", "EMEA", "UK",
		"US", "USA", "NA", "NORTH AMERICA", "North America", "LATAM", "Latam", "LATIN AMERICA", "Latin America",
		"ASIA", "Asia", "SEA", "APAC", "MENA", "CIS", "RU", "TR", "AR", "BR",
	].join("|");
	// One region or several ("EU/NA", "EU & UK"), maybe in brackets, maybe with
	// a note after it ("EU (without RU/CIS)").
	const keyShopRegionGroup = "[\\[(]?(" + keyShopRegionNames + ")(\\s*[/&,]\\s*(" + keyShopRegionNames + "))*[\\])]?(\\s+\\([^)]*\\))?";
	// A region before the platform or the kind of key: "Baldur's Gate 3 EU PC
	// Steam Altergift", "Football Manager 27 EU (without RU/CIS) PC Steam CD
	// Key", "Game (EU/NA) Steam Key".
	const keyShopRegion = new RegExp("\\s+" + keyShopRegionGroup + "(?=\\s+(PC\\s+)?[A-Za-z.]+\\s+(CD\\s+)?(Key|Gift|Altergift|Code)\\b)", "g");
	// Regions left at the end of a name: "PEAK (PC) Global", "Game EU/NA".
	const keyShopTrailingRegion = new RegExp("(\\s+" + keyShopRegionGroup + ")+\\s*$");

	function withoutRegions(name) {
		const left = name.replace(keyShopTrailingRegion, "").trim();
		return left || name;
	}

	//////////////////////////////////////////////////
	// Out of region: a key shop's title names the region its key works in
	// ("… Steam Key EU", "… LATAM", "… Global"). Checked against the user's
	// country (Settings, or from Steam), a key whose regions all leave it out
	// is tagged OUT OF REGION, and "Hide out-of-region keys" can hide it, on
	// the sites in regionTagSites. Only a clear "no" counts: titles with no
	// region, Global, ROW (each shop means something else by it) and border
	// cases (EU for the UK or Switzerland, NA for Mexico) are left alone.
	const regionTagSites = ["gamivo.com", "kinguin.net", "eneba.com", "gameseal.com", "difmark.com", "hrkgame.com", "g2a.com"];
	const regionGroups = (() => {
		const eu = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO";
		const latam = "AR BO BR CL CO CR CU DO EC SV GT HN MX NI PA PY PE PR UY VE";
		const sea = "ID MY PH SG TH VN KH LA MM BN TL";
		const asia = `CN JP KR TW HK MO MN IN PK BD LK NP BT MV ${sea}`;
		const mena = "AE SA QA KW BH OM YE IQ IR JO LB SY IL PS EG LY TN DZ MA";
		const set = (codes) => new Set(codes.split(" "));
		return {
			EU: {in: set(eu), maybe: set("GB CH")},
			UK: {in: set("GB")},
			US: {in: set("US")},
			NA: {in: set("US CA"), maybe: set("MX")},
			LATAM: {in: set(latam)},
			BR: {in: set("BR")},
			AR: {in: set("AR")},
			TR: {in: set("TR")},
			RU: {in: set("RU")},
			CIS: {in: set("RU BY KZ AM AZ KG MD TJ UZ TM"), maybe: set("UA GE")},
			ASIA: {in: set(asia), maybe: set("KZ")},
			SEA: {in: set(sea)},
			APAC: {in: set(`${asia} AU NZ FJ PG`)},
			MENA: {in: set(mena)},
			// Europe, the Middle East and Africa: a clear no only for the Americas and Asia-Pacific.
			EMEA: {notIn: set(`US CA MX ${latam} ${asia} AU NZ`)},
		};
	})();
	const regionAliases = {GLOBAL: "GLOBAL", WORLDWIDE: "GLOBAL", ROW: "ROW", EUROPE: "EU", USA: "US", "NORTH AMERICA": "NA", "LATIN AMERICA": "LATAM"};
	const regionWord = new RegExp(`(^|[^A-Za-z])(${keyShopRegionNames})(?![A-Za-z])`, "g");

	// The regions a title names, as codes ("EU", "NA", "GLOBAL"), from where
	// key shops put them: at the end and before the kind of key. Notes on
	// what's left out ("EU (without RU/CIS)") aren't regions of the key.
	function titleRegions(title) {
		const places = [...title.matchAll(keyShopRegion), title.match(keyShopTrailingRegion)].filter(Boolean).map((match) => match[0].replace(/\((without|excluding|except|exc\.?|no|not)\b[^)]*\)/gi, ""));
		const codes = new Set();
		for (const place of places) {
			for (const match of place.matchAll(regionWord)) {
				const word = match[2].toUpperCase();
				codes.add(regionAliases[word] ?? word);
			}
		}
		return [...codes];
	}

	// true: the key works in `country`; false: clearly not; null: can't tell.
	function regionAllows(region, country) {
		if (region === "GLOBAL") return true;
		const group = regionGroups[region];
		if (!group) return null;
		if (group.notIn) return group.notIn.has(country) ? false : null;
		if (group.in.has(country)) return true;
		return group.maybe?.has(country) ? null : false;
	}

	// Tags a key shop card whose title rules out the user's country. `cover`
	// gets the OUT OF REGION tag; `card` the class the filter goes by.
	function markRegion(card, cover, title) {
		if (!title || !regionTagSites.includes(siteHostname()) || card.classList.contains("bh_out_of_region")) return;
		const regions = titleRegions(title);
		const country = wantedRegion().country;
		const verdicts = regions.map((region) => regionAllows(region, country));
		if (!verdicts.length || verdicts.some((verdict) => verdict !== false)) return;
		card.classList.add("bh_out_of_region");
		if (getComputedStyle(cover).position === "static") cover.style.position = "relative";
		const tag = document.createElement("bh-region");
		tag.textContent = "OUT OF REGION";
		tag.title = `For ${regions.join(", ")}; your country is ${country} (Bundle Helper)`;
		cover.append(tag);
		debugLog.add("site", `out of region (${regions.join(", ")}, you: ${country}): ${title}`);
		filterCard(card);
	}

	// "Hide out-of-region keys": only on the sites that tag regions.
	function regionFilterHere() {
		return getSetting("filter_region") && regionTagSites.includes(siteHostname());
	}

	// Kinguin and Gamivo: names with the kind of key, sometimes a region before
	// it, and sometimes "DLC" after the name ("Poppy Playtime - Chapter 2 DLC").
	function keyShopGameName(title) {
		// "PRE-ORDER" sits between the name and the region: "… Commander Edition PRE-ORDER LATAM PC Steam CD Key".
		const name = withoutRegions(keyTypeGameName(title.replace(/\s+pre-?order\b/gi, "").replace(keyShopRegion, "")).replace(/\s+DLC$/i, "").trim());
		return isNotAGame(name) ? "" : name;
	}

	// Difmark and GameSeal: the platform in brackets and sometimes a region
	// after it, with no kind of key: "PEAK (PC) Global".
	function bracketPlatformGameName(title) {
		const name = withoutRegions(title.replace(keyShopPlatform, " ").replace(/\s+/g, " ").trim());
		return isNotAGame(name) ? "" : name;
	}

	// Marks one key shop card: looks its name up on Steam, then puts the frame,
	// the label and the Steam button (bottom-right) on its cover box. The
	// frame and label go right after the image, on the same layer, so they
	// show over the picture while the shop's badges after it (discounts,
	// "GIFT") stay on top of them.
	// `title`: the shop's whole title, for the region in it (markRegion).
	function markKeyShopCard(card, cover, name, source, title = "") {
		card.classList.add("bh_already_processed", "bh_keyshop_card");
		markRegion(card, cover, title);
		lookUpAndMark(card, name, source, (match) => markOnCover(card, cover, match));
	}

	// Marks every new card matching the CSS selector by its name (see
	// markKeyShopCard). read(card) gives [cover, name, title]; a card without
	// a cover or a name is left for a later scan. `rule` names the cards in
	// the debug report.
	function markCardsByName(rule, selector, source, read) {
		for (const card of newItems(rule, selector)) {
			const [cover, name, title] = read(card);
			if (cover && name) markKeyShopCard(card, cover, name, source, title);
		}
	}

	// A site that redraws a cover (Kinguin's React gallery) can drop the
	// frame, label and Steam button while the cover keeps its classes: it
	// counts as new again (the lookup is saved, so it asks Steam nothing new).
	function forgetRedrawnCover(cover, name) {
		if (!cover.classList.contains("bh_checked") || cover.querySelector(":scope > bh-frame")) return;
		cover.classList.remove(...[...cover.classList].filter((css) => css.startsWith("bh_")));
		cover.querySelectorAll(":scope > bh-label, :scope > .bh_steamlink, :scope > bh-region").forEach((node) => node.remove());
		debugLog.add("site", `cover redrawn by the site, marked again: ${name}`);
	}

	// A game on a store's key page (an order, a key library): marked on its
	// cover like a card, revealed or not, so it shows whether you own it
	// before you redeem (Steam allows only a few failed tries an hour). No key
	// is involved, only the name or the store's Steam ID. The filter never
	// hides it (isFilterableCard): it's something you bought. `find` resolves
	// to the match, when the store knows more than the name.
	function markKeyItem(cover, name, source, find = () => resolveOwnedName(name)) {
		forgetRedrawnCover(cover, name);
		if (cover.classList.contains("bh_already_processed")) return;
		cover.classList.add("bh_key_item", "bh_already_processed", "bh_keyshop_card");
		find().then((match) => {
			recordItem(name, source, match);
			if (match) markOnCover(cover, cover, match);
		}).catch(onLookupError(cover, name, source));
	}

	// A game on a key page with no cover to mark (Humble's library rows): a
	// badge right after `after` saying OWNED, WISHLIST, IGNORED or NOT OWNED,
	// with the Steam button. Same lookups as markKeyItem; never filtered.
	// A site that reuses its rows for other games (Humble's library list, as
	// it's searched or sorted) gets the badge made again for the new name.
	function markKeyItemBadge(after, name, source, find = () => resolveOwnedName(name)) {
		const old = after.nextElementSibling?.matches("bh-badge") ? after.nextElementSibling : null;
		if (old && old.dataset.bhName === name) return;
		old?.remove();
		const badge = document.createElement("bh-badge");
		badge.className = "bh_key_item bh_already_processed";
		badge.dataset.bhName = name;
		after.after(badge);
		find().then((match) => {
			if (!badge.isConnected) return;
			recordItem(name, source, match);
			if (!match) {
				badge.classList.add("bh_nomatch");
				return;
			}
			markMatch(badge, match, (link) => badge.append(link));
		}).catch(onLookupError(badge, name, source));
	}

	// A game page's own game: marked on its cover picture like a card (frame,
	// label, Steam button bottom-right), never on its title. `match` when the
	// page has the Steam ID, else `name` is looked up. The filter never hides
	// it (isFilterableCard).
	// `title`: the shop's whole title, for the region in it (markRegion).
	function markGamePageCover(cover, name, source, match = null, title = "") {
		if (!cover) return;
		forgetRedrawnCover(cover, name);
		if (cover.classList.contains("bh_already_processed")) return;
		cover.classList.add("bh_game_page");
		if (!match) {
			markKeyShopCard(cover, cover, name, source, title);
			return;
		}
		cover.classList.add("bh_already_processed", "bh_keyshop_card");
		recordItem(name, source, match);
		markOnCover(cover, cover, match);
	}

	// A game page's main cover picture: the one named like the page's title,
	// outside any card link (cards for other games are links). A page can
	// hold copies that aren't shown (one for phones, a gallery's off-screen
	// slides), so a picture on screen wins. In a slide gallery the gallery's
	// window is the cover, so the marking stays put while the slides move.
	const galleryWindowSelector = ".slider-frame, .embla__viewport, .swiper, .slick-list, .owl-stage-outer, .splide__track, .glide__track, .keen-slider";

	function gamePageCoverByTitle(title) {
		const named = [...document.querySelectorAll("img[alt]")].filter((image) => image.alt.trim() === title && !image.closest("a[href]"));
		const coverOf = (image) => image.closest(galleryWindowSelector) ?? image.closest("picture")?.parentElement ?? image.parentElement;
		const onScreen = named.filter(isOnScreenPicture);
		// Two copies in the same place (Kinguin's gallery and its fade-in copy):
		// the one drawn on top, whose box holds what's at its centre.
		const onTop = onScreen.find((image) => {
			const box = image.getBoundingClientRect();
			const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
			return hit && coverOf(image).contains(hit);
		});
		const img = onTop ?? onScreen[0] ?? named[0];
		return img ? coverOf(img) : null;
	}

	function isOnScreenPicture(image) {
		const box = image.getBoundingClientRect();
		return box.width > 0 && box.height > 0 && box.right > 0 && box.left < window.innerWidth;
	}

	// The Steam app ID in a link to the game's Steam store page inside `root`
	// (sites that show the game's Steam reviews link to them), or null.
	function steamAppInLink(root) {
		const id = root?.querySelector('a[href*="store.steampowered.com/app/"]')?.href.match(/\/app\/(\d+)/)?.[1];
		return id ? {type: "app", id: Number(id)} : null;
	}

	// Marks a card from a match (looked up, or the store's own Steam ID) with
	// the frame, label and Steam button on its cover, as markKeyShopCard
	// describes.
	function markOnCover(card, cover, match) {
		card.classList.add("bh_keyshop_card");
		makeCard(cover);
		const image = [...cover.children].find((child) => child.matches("img") || child.querySelector("img"));
		// The frame and label go on the picture's own layer, right after it, so
		// they show over it (IsThereAnyDeal's box art is on layer 2).
		const imageLayer = image ? Number.parseInt(getComputedStyle(image).zIndex, 10) : NaN;
		cover.style.setProperty("--bh-layer", Number.isFinite(imageLayer) ? String(imageLayer) : "auto");
		const marking = [cover.querySelector(":scope > bh-frame"), cover.querySelector(":scope > bh-label")];
		if (image) image.after(...marking);
		else cover.prepend(...marking);
		markMatch(card, match, (link) => {
			link.classList.add("bh_cover_steamlink");
			cover.appendChild(link);
		});
	}

	//////////////////////////////////////////////////
	// Steam key redeemer (setting "redeem_keys", on unless switched off)
	//
	// On a store's key pages, a Redeem button by each revealed Steam key and a
	// Redeem all button for the page. Keys go to Steam's own activation
	// (account/ajaxregisterkey), signed in as the user in this browser, one at
	// a time; Steam's answer shows by the key. Keys the store hasn't revealed
	// are never revealed. Keys are never saved, and the debug log shows only
	// their last 5 characters. Steam allows about 10 failed tries an hour and
	// then refuses every key for about an hour: the buttons wait that out.
	// Each site's handler hands its keys to addRedeemButtons and its rescan to
	// redeemerRescan.

	const steamKeyPattern = /^[A-Z0-9]{5}(-[A-Z0-9]{5}){2,4}$/;
	const redeemBlockedKey = "bh_redeem_blocked_until";
	const redeemBlockSeconds = 60 * 60;
	let redeemerRescan = null;
	let steamSessionId = null;
	let redeemQueue = Promise.resolve();

	// Steam's answers (purchase_result_details) that aren't a success.
	const redeemResults = {
		9: ["owned", "Already on your Steam account"],
		13: ["error", "Not available in your Steam account's region"],
		14: ["error", "Steam says the key isn't valid"],
		15: ["error", "Already redeemed on another Steam account"],
		24: ["error", "Needs the base game on your account first"],
		36: ["error", "A PlayStation 3 key: redeemed through PlayStation Network"],
		50: ["error", "A Steam wallet code: redeem it on Steam's wallet page"],
		53: ["wait", "Too many tries: Steam refuses keys for about an hour"],
	};

	const keyEnd = (key) => "…" + key.slice(-5);

	function redeemBlockedFor() {
		return Math.max(0, GM_getValue(redeemBlockedKey, 0) - getUnixTimestamp());
	}

	// The session ID from Steam's "Activate a Product" page, which Steam needs
	// with a key. Signed out, Steam sends its login page instead: null.
	function fetchSteamSessionId() {
		return new Promise((resolve) => {
			GM_xmlhttpRequest({
				method: "GET",
				url: "https://store.steampowered.com/account/registerkey",
				timeout: steamRequestTimeoutMs,
				onload: (response) => resolve(response.status === 200 ? response.responseText.match(/g_sessionID\s*=\s*"([0-9a-f]+)"/i)?.[1] ?? null : null),
				onerror: () => resolve(null),
				ontimeout: () => resolve(null),
				onabort: () => resolve(null),
			});
		});
	}

	// Sends one key to Steam: {state, text}, state "done", "owned", "error"
	// or "wait".
	function sendKeyToSteam(key, sessionId) {
		return new Promise((resolve) => {
			const failed = (why) => resolve({state: "error", text: `Steam didn't answer (${why}); try again`});
			GM_xmlhttpRequest({
				method: "POST",
				url: "https://store.steampowered.com/account/ajaxregisterkey/",
				headers: {"Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"},
				data: `product_key=${encodeURIComponent(key)}&sessionid=${encodeURIComponent(sessionId)}`,
				timeout: steamRequestTimeoutMs,
				onload: (response) => {
					let data = null;
					try { data = typeof response.response === "object" && response.response ? response.response : JSON.parse(response.responseText); } catch { data = null; }
					if (response.status !== 200 || !data) {
						resolve({state: "session", text: ""});
						return;
					}
					if (data.success === 1) {
						const names = (data.purchase_receipt_info?.line_items ?? []).map((item) => item.line_item_description).filter(Boolean);
						resolve({state: "done", text: `Redeemed${names.length ? ": " + names.join(", ") : ""}`});
						return;
					}
					const code = data.purchase_result_details;
					const [state, text] = redeemResults[code] ?? ["error", `Steam couldn't redeem it (code ${code ?? "none"})`];
					resolve({state, text});
				},
				onerror: () => failed("network error"),
				ontimeout: () => failed("timed out"),
				onabort: () => failed("stopped"),
			});
		});
	}

	// Redeems one key, queued behind any other: {state, text}.
	function redeemKey(key) {
		const run = async () => {
			const wait = redeemBlockedFor();
			if (wait) return {state: "wait", text: `Steam refuses keys for now; try again in ${Math.ceil(wait / 60)} min`};
			for (let attempt = 0; attempt < 2; attempt++) {
				steamSessionId ??= await fetchSteamSessionId();
				if (!steamSessionId) return {state: "error", text: "Sign in at store.steampowered.com in this browser first"};
				const result = await sendKeyToSteam(key, steamSessionId);
				if (result.state === "session") {
					// An old session ID: fetched again, once.
					steamSessionId = null;
					continue;
				}
				if (result.state === "wait") GM_setValue(redeemBlockedKey, getUnixTimestamp() + redeemBlockSeconds);
				debugLog.add("redeem", `${keyEnd(key)}: ${result.text}`);
				return result;
			}
			return {state: "error", text: "Steam turned the request down; reload the page and try again"};
		};
		const result = redeemQueue.then(run);
		redeemQueue = result.catch(() => {});
		return result;
	}

	let redeemerStyled = false;
	function addRedeemerStyle() {
		if (redeemerStyled) return;
		redeemerStyled = true;
		GM_addStyle(`
			.bh_redeem { display: flex; align-items: center; gap: 8px; margin-top: 6px; font: 13px/1.3 Arial, sans-serif; }
			.bh_redeem_all { margin: 8px 0 12px; }
			.bh_redeem button {
				border: 0; border-radius: 3px; padding: 5px 12px; cursor: pointer;
				background: #1a9fff; color: #fff; font: bold 13px Arial, sans-serif;
			}
			.bh_redeem button:disabled { opacity: 0.6; cursor: default; }
			.bh_redeem button.bh_redeem_copy { background: #4b5563; }
			.bh_redeem_status[data-state="done"] { color: #5ba32b; }
			.bh_redeem_status[data-state="owned"] { color: #f0883e; }
			.bh_redeem_status[data-state="error"] { color: #e5534b; }
			.bh_redeem_status[data-state="wait"] { color: #d2a300; }
			.bh_site_redeem_hidden { display: none !important; }
		`);
	}

	function showRedeemResult(entry, result) {
		entry.status.textContent = result.text;
		entry.status.dataset.state = result.state;
		entry.done = result.state === "done" || result.state === "owned";
		entry.button.disabled = entry.done;
		entry.button.textContent = {done: "Redeemed", owned: "Owned"}[result.state] ?? "Redeem";
	}

	async function redeemEntry(entry) {
		entry.button.disabled = true;
		entry.status.textContent = "Sending to Steam…";
		entry.status.dataset.state = "";
		showRedeemResult(entry, await redeemKey(entry.key));
	}

	// Copies text to the clipboard (after a click); false when the browser
	// refuses. The old way (a hidden text box and the copy command) when the
	// clipboard API isn't there.
	async function copyText(text) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			const box = document.createElement("textarea");
			box.value = text;
			box.style.cssText = "position: fixed; left: -9999px; top: 0;";
			document.body.appendChild(box);
			box.select();
			let copied = false;
			try { copied = document.execCommand("copy"); } catch { copied = false; }
			box.remove();
			return copied;
		}
	}

	// Adds the buttons. `keys`: [{key, after, name}] with `after` the element
	// the key's buttons go after and `name` the game's name as the store shows
	// it; `allAfter`: where Redeem all goes. Keys already given a button are
	// skipped, so a site can call it on every scan. Each key gets Redeem and
	// Copy; Copy puts the name and the key on the clipboard, on two lines.
	const redeemEntries = new Map();
	// A revealed key's box can show before the key is in it, filled in with no
	// change the page watcher sees: checked again every second, for a minute.
	let redeemRecheck = null;
	let redeemRechecks = 0;
	// `rowClass`: an extra class on each key's row, for a site's own spacing.
	function addRedeemButtons(keys, allAfter, rowClass = "") {
		if (!getSetting("redeem_keys")) return;
		addRedeemerStyle();
		let waiting = false;
		for (const {key, after, name = ""} of keys) {
			const cleanKey = key.trim().toUpperCase();
			if (after.nextElementSibling?.classList.contains("bh_redeem")) continue;
			if (!steamKeyPattern.test(cleanKey)) {
				waiting ||= !cleanKey;
				continue;
			}
			const row = document.createElement("div");
			row.className = `bh_redeem ${rowClass}`.trim();
			const button = document.createElement("button");
			button.type = "button";
			button.textContent = "Redeem";
			button.title = "Redeem this key on your Steam account (Bundle Helper)";
			const copy = document.createElement("button");
			copy.type = "button";
			copy.className = "bh_redeem_copy";
			copy.textContent = "Copy";
			copy.title = "Copy the game's name and the key (Bundle Helper)";
			const status = document.createElement("span");
			status.className = "bh_redeem_status";
			row.append(button, copy, status);
			after.after(row);
			hideSiteRedeemLinks(row, cleanKey);
			const entry = {key: cleanKey, button, status, done: false};
			redeemEntries.set(row, entry);
			button.addEventListener("click", (event) => {
				event.preventDefault();
				event.stopPropagation();
				redeemEntry(entry);
			});
			const cleanName = name.replace(/\s+/g, " ").trim();
			copy.addEventListener("click", async (event) => {
				event.preventDefault();
				event.stopPropagation();
				const copied = await copyText(cleanName ? `${cleanName}\n${cleanKey}` : cleanKey);
				copy.textContent = copied ? "Copied" : "Couldn't copy";
				setTimeout(() => { copy.textContent = "Copy"; }, 1500);
			});
		}
		if (!waiting) redeemRechecks = 0;
		else if (!redeemRecheck && redeemRechecks < 60) {
			redeemRechecks++;
			redeemRecheck = setTimeout(() => {
				redeemRecheck = null;
				redeemerRescan?.();
			}, 1000);
		}
		for (const row of redeemEntries.keys()) if (!row.isConnected) redeemEntries.delete(row);
		const count = redeemEntries.size;
		// Redeem all only with 2 keys or more on the page.
		let all = document.querySelector(".bh_redeem_all");
		if (count < 2 || !allAfter) {
			all?.remove();
			return;
		}
		if (!all) {
			all = document.createElement("div");
			all.className = "bh_redeem bh_redeem_all";
			const button = document.createElement("button");
			button.type = "button";
			const status = document.createElement("span");
			status.className = "bh_redeem_status";
			all.append(button, status);
			button.addEventListener("click", (event) => {
				event.preventDefault();
				redeemAll(button, status);
			});
		}
		if (allAfter.nextElementSibling !== all) allAfter.after(all);
		const left = [...redeemEntries.values()].filter((entry) => !entry.done).length;
		const allButton = all.querySelector("button");
		// Changed only when different: the site's page watcher sees every
		// change, and an unchanged label mustn't set it off again.
		const label = `Redeem all revealed keys (${left})`;
		if (!allButton.dataset.busy && allButton.textContent !== label) {
			allButton.textContent = label;
			allButton.disabled = !left;
		}
	}

	async function redeemAll(button, status) {
		const entries = [...redeemEntries.values()].filter((entry) => !entry.done);
		if (!entries.length) return;
		if (!window.confirm(`Redeem ${entries.length} key${entries.length === 1 ? "" : "s"} on your Steam account, one at a time?`)) return;
		button.dataset.busy = "1";
		button.disabled = true;
		let done = 0;
		let stopped = false;
		for (const entry of entries) {
			status.textContent = `Redeeming ${done + 1} of ${entries.length}…`;
			status.dataset.state = "";
			await redeemEntry(entry);
			done++;
			if (entry.status.dataset.state === "wait" || /^Sign in/.test(entry.status.textContent)) {
				status.textContent = `Stopped after ${done} of ${entries.length}: ${entry.status.textContent}`;
				status.dataset.state = entry.status.dataset.state;
				stopped = true;
				break;
			}
			// A short gap between keys, gentler on Steam.
			if (done < entries.length) await new Promise((resolve) => setTimeout(resolve, 1500));
		}
		if (!stopped) {
			status.textContent = `Done: ${entries.filter((entry) => entry.done).length} of ${entries.length} redeemed or already owned`;
			status.dataset.state = "done";
		}
		delete button.dataset.busy;
		const left = [...redeemEntries.values()].filter((entry) => !entry.done).length;
		button.textContent = `Redeem all revealed keys (${left})`;
		button.disabled = !left;
	}

	// The setting switched on or off on an open page.
	function applyRedeemerSetting() {
		if (getSetting("redeem_keys")) {
			redeemerRescan?.();
			return;
		}
		document.querySelectorAll(".bh_redeem").forEach((row) => row.remove());
		redeemEntries.clear();
		document.querySelectorAll(".bh_site_redeem_hidden").forEach((link) => link.classList.remove("bh_site_redeem_hidden"));
	}

	// The store's own "Redeem on Steam" link for a key that now has Redeem
	// (Fanatical's, YuPlay's) is hidden, so the page offers one way to redeem
	// it: a link to Steam's activation page with this key, or the only such
	// link in the nearest box holding this key's buttons and no other key's.
	// Switching the redeemer off shows them again (applyRedeemerSetting).
	const steamActivationLink = 'a[href*="store.steampowered.com/account/registerkey"]';
	function hideSiteRedeemLinks(row, key) {
		addRedeemerStyle();
		const hide = (link) => link.classList.add("bh_site_redeem_hidden");
		for (const link of document.querySelectorAll(steamActivationLink)) {
			if (new URL(link.href, location.href).searchParams.get("key")?.trim().toUpperCase() === key) hide(link);
		}
		let scope = row.parentElement;
		for (let level = 0; scope && scope !== document.body && level < 5; level++, scope = scope.parentElement) {
			if (scope.querySelectorAll(".bh_redeem:not(.bh_redeem_all)").length > 1) return;
			const links = scope.querySelectorAll(steamActivationLink);
			if (links.length) {
				links.forEach(hide);
				return;
			}
		}
	}

	// Revealed keys on any other site (Kinguin's checkout and key windows, and
	// the other key shops'), for sites without a key rule of their own: an
	// element whose whole text is a key, or a field holding one. Its box is
	// the largest element around it showing nothing but the key (Kinguin's
	// bordered box with its copy icon); the buttons go under it. The product
	// is the nearest box around that holding a heading and no other key; the
	// key is used only when that box says "Steam" ("Platform: Steam", "… PC
	// Steam CD Key"), so a console or other launcher's key is never sent to
	// Steam. The heading names the game for Copy, and gets the ownership
	// badge (markKeyItemBadge).
	function findShopKeys() {
		const found = [];
		const seen = new Set();
		const isKey = (text) => text.length >= 17 && text.length <= 29 && steamKeyPattern.test(text);
		const walker = document.createTreeWalker(document.body, 4); // NodeFilter.SHOW_TEXT
		const places = [];
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			// Most text is too short for a key: passed over before it's trimmed.
			if (node.nodeValue.length < 17) continue;
			const text = node.nodeValue.trim();
			if (isKey(text) && node.parentElement) places.push([node.parentElement, text]);
		}
		for (const field of document.querySelectorAll("input")) {
			const text = (field.value ?? "").trim();
			if (isKey(text)) places.push([field, text]);
		}
		for (const [element, key] of places) {
			if (element.closest("bundle-helper, .bh_redeem, script, style, textarea")) continue;
			let box = element;
			while (box.parentElement && box.parentElement !== document.body && box.parentElement.textContent.trim() === (element.matches("input") ? "" : key) && !box.parentElement.querySelector("h1, h2, h3, h4")) box = box.parentElement;
			if (seen.has(box)) continue;
			seen.add(box);
			let product = box.parentElement;
			let heading = null;
			for (let level = 0; product && product !== document.body && level < 10; level++, product = product.parentElement) {
				const keysInside = [...product.querySelectorAll("*")].filter((e) => !e.children.length && isKey(e.textContent.trim())).length + [...product.querySelectorAll("input")].filter((f) => isKey((f.value ?? "").trim())).length;
				if (keysInside > 1) { product = null; break; }
				// The product's title ("… PC Steam CD Key") over a window's own
				// heading ("VIEW YOUR PRODUCT"); else the last heading before
				// the key.
				const headings = [...product.querySelectorAll("h1, h2, h3, h4")].filter((h) => !h.closest("bundle-helper"));
				heading = headings.find((h) => keyTypeGameName(h.textContent.replace(/\s+/g, " ").trim())) ?? headings.filter((h) => h.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING).pop() ?? headings[0] ?? null;
				if (heading) break;
				// No heading, but a link to Steam's activation page with the key
				// (YuPlay's orders: "Discounty", "Activation code:", the key,
				// "Redeem on Steam"): the box is the product, and its title is
				// its largest text, not a label ("…:"), a link or the key.
				if (product.querySelector('a[href*="store.steampowered.com/account/registerkey"]')) {
					const texts = [...product.querySelectorAll("*")].filter((e) => {
						const text = e.textContent.trim();
						return !e.children.length && text && !isKey(text) && !text.endsWith(":") && !e.closest("a, button, bh-badge, .bh_redeem") && !box.contains(e);
					});
					heading = texts.reduce((best, e) => (!best || parseFloat(getComputedStyle(e).fontSize) > parseFloat(getComputedStyle(best).fontSize) ? e : best), null);
					if (heading) break;
				}
			}
			if (!product || !heading || !/\bsteam\b/i.test(product.textContent)) continue;
			const title = heading.textContent.replace(/\s+/g, " ").trim();
			// A key box in a row with things beside it (YuPlay's key and its
			// "Redeem on Steam" link): the buttons go below the whole row, not
			// squeezed into it between the two.
			const row = box.parentElement;
			const rowStyle = row && row !== product ? getComputedStyle(row) : null;
			const after = rowStyle && /flex/.test(rowStyle.display) && !rowStyle.flexDirection.startsWith("column") ? row : box;
			found.push({key, after, heading, title, name: keyShopGameName(title) || withoutRegions(title)});
		}
		return found;
	}

	function processShopKeys() {
		if (!getSetting("redeem_keys")) return;
		const keys = findShopKeys();
		if (!keys.length) return;
		for (const {heading, name} of keys) {
			if (name) markKeyItemBadge(heading, name, "store's key, its game's name looked up on Steam");
		}
		addRedeemButtons(keys.map(({key, after, name}) => ({key, after, name})), document.querySelector("h1"));
	}

	//////////////////////////////////////////////////
	// The baseline: the features every site should have, wherever it has that
	// kind of page. The code differs per site; the features must not.
	//   lists:    game lists (home, search, categories, deals) marked
	//   gamePage: the page's own game marked on its visible cover
	//   bundles:  every game on a bundle page marked
	//   pageFill: a filtered paged list topped up from the next pages
	//   region:   region and currency picked from Steam
	// The filter and the debug report come from the core on every site.
	// Each site says, per feature: "yes" (a rule exists), "no" (the site has
	// such pages but no rule yet), "n/a" (it has no such pages) or "?" (not
	// known yet; to be checked on the live site). pageFill and region are
	// read from pageFillSites and regionSites, so they can't disagree; a
	// value here only says why a site without an entry there needs none.
	// Shown in the debug report's Baseline section, so a missing feature is
	// listed as missing instead of a page that quietly does nothing.

	const baselineFeatures = [
		["lists", "Game lists"],
		["gamePage", "Game page"],
		["bundles", "Bundle pages"],
		["pageFill", "Page fill"],
		["region", "Region and currency"],
	];

	const siteBaselines = {
		"allkeyshop.com": {lists: "yes", gamePage: "yes", bundles: "n/a"},
		"difmark.com": {lists: "yes", gamePage: "yes", bundles: "n/a", pageFill: "no", region: "?"},
		"digiphile.co": {lists: "n/a", gamePage: "n/a", bundles: "yes", pageFill: "n/a", region: "?"},
		"eneba.com": {lists: "yes", gamePage: "yes", bundles: "n/a", region: "no"},
		"fanatical.com": {lists: "yes", gamePage: "yes", bundles: "yes", region: "no"},
		"g2a.com": {lists: "yes", gamePage: "?", bundles: "?", pageFill: "?", region: "?"},
		"gameboost.com": {lists: "yes", gamePage: "yes", bundles: "n/a", pageFill: "no", region: "?"},
		"gameseal.com": {lists: "yes", gamePage: "yes", bundles: "n/a"},
		"gamivo.com": {lists: "yes", gamePage: "yes", bundles: "n/a", pageFill: "no"},
		"gg.deals": {lists: "yes", gamePage: "yes", bundles: "n/a", pageFill: "no", region: "n/a"},
		"greenmangaming.com": {lists: "yes", gamePage: "yes", bundles: "n/a", pageFill: "no", region: "no"},
		"greenmangamingbundles.com": {lists: "n/a", gamePage: "n/a", bundles: "yes", pageFill: "n/a", region: "?"},
		"hrkgame.com": {lists: "yes", gamePage: "yes", bundles: "?", pageFill: "?", region: "?"},
		"humblebundle.com": {lists: "yes", gamePage: "yes", bundles: "yes", region: "?"},
		"indiegala.com": {lists: "yes", gamePage: "yes", bundles: "yes", pageFill: "no", region: "?"},
		"isthereanydeal.com": {lists: "yes", gamePage: "yes", bundles: "n/a", pageFill: "no", region: "n/a"},
		"itch.io": {lists: "yes", gamePage: "yes", bundles: "?", pageFill: "no", region: "n/a"},
		"kinguin.net": {lists: "yes", gamePage: "yes", bundles: "?", region: "no"},
		"sgtools.info": {lists: "yes", gamePage: "n/a", bundles: "n/a", pageFill: "n/a", region: "n/a"},
		"steamdb.info": {lists: "?", gamePage: "n/a", bundles: "n/a", pageFill: "n/a", region: "n/a"},
		"steamgifts.com": {lists: "?", gamePage: "n/a", bundles: "n/a", pageFill: "n/a", region: "n/a"},
		"steamground.com": {lists: "no", gamePage: "yes", bundles: "?", pageFill: "?", region: "?"},
		"tiltify.com": {lists: "?", gamePage: "n/a", bundles: "yes", pageFill: "n/a", region: "n/a"},
		"yuplay.com": {lists: "yes", gamePage: "yes", bundles: "n/a", pageFill: "no", region: "?"},
		"steampeek.hu": {lists: "yes", gamePage: "yes", bundles: "n/a", pageFill: "n/a", region: "n/a"},
	};

	// One site's baseline, pageFill and region read from their own tables.
	function siteBaseline(host) {
		const declared = siteBaselines[host] ?? {};
		const status = {};
		for (const [feature] of baselineFeatures) status[feature] = declared[feature] ?? "?";
		if (pageFillSites[host]) status.pageFill = "yes";
		else if (status.pageFill === "yes") status.pageFill = "no";
		if (regionSites[host]) status.region = "yes";
		else if (status.region === "yes") status.region = "no";
		return status;
	}

	//////////////////////////////////////////////////
	// Site handlers, by host. Each starts with a note on the pages it covers.

	const siteMapping = {
		"allkeyshop.com": function() {
			// Catalogue and game lists: cards matched by name. AllKeyShop adds the
			// platform to the name ("GTA 6 Xbox Series"), which is left out; keys
			// for any platform are checked against the Steam library. No Steam IDs
			// on the page. An invisible link over the whole card (layer 7) opens the
			// game's price page; the marked cover goes above it and lets every
			// click through except on the Steam button.
			document.body.classList.add("bh_basic_style");
			GM_addStyle(`
				.bh_keyshop_card .bh_card.bh_aks_cover {
					z-index: 8;
					pointer-events: none;
				}
				.bh_keyshop_card .bh_aks_cover .bh_steamlink {
					pointer-events: auto;
				}
			`);
			const aksPlatform = /\s+(PC|Mac|Linux|Steam|Xbox Series X\|S|Xbox Series|Xbox One|Xbox|PS5|PS4|PlayStation [45]|Nintendo Switch 2|Nintendo Switch|Switch 2|Switch)$/i;
			// Accounts ("GTA 6 PS5 Account") and Windows or Office licences aren't games.
			function aksGameName(title) {
				let name = title.trim();
				if (/\baccount$/i.test(name) || /^(windows|microsoft office|office) \d/i.test(name)) return "";
				while (aksPlatform.test(name)) name = name.replace(aksPlatform, "").trim();
				return isNotAGame(name) ? "" : name;
			}
			// Card links start with the currency's part of the address on the
			// other currencies' pages ("/blog/en-us/buy-…" for USD).
			function processAllKeyShop() {
				const overlays = document.querySelectorAll('a.absolute[href*="/blog/"][href*="/buy-"]');
				noteRule("AllKeyShop cards (card link over a catalogue cover)", overlays.length);
				for (const overlay of overlays) {
					const card = overlay.parentElement;
					if (!card || card.classList.contains("bh_already_processed")) continue;
					const img = card.querySelector('img[src*="/images/catalog/"]');
					const cover = img?.parentElement?.parentElement;
					const name = aksGameName(card.querySelector("p")?.textContent ?? img?.alt ?? "");
					if (!cover || !name) continue;
					cover.classList.add("bh_aks_cover");
					markKeyShopCard(card, cover, name, "AllKeyShop card title, looked up on Steam");
				}
				// A game's price page: its name in the heading, marked on the
				// picture gallery at the top.
				if (/\/buy-[^/]+-compare-prices\/?$/.test(location.pathname)) {
					const name = aksGameName(document.querySelector('h1 [data-itemprop="name"]')?.textContent ?? "");
					if (name) markGamePageCover(document.querySelector("#gamepageSlider"), name, "AllKeyShop page title, looked up on Steam");
				}
			}
			watchAllForChanges("body", processAllKeyShop, 1000);
		},
		"digiphile.co": function() {
			// Collection pages: Steam IDs from Digiphile's own page data, where each
			// item has its "title" and, for a game, its "steamAppId". The page is
			// a Next.js app that keeps that data in self.__next_f, a list of text
			// chunks. Game cards are found by their cover's alt text, which is the
			// item's title. Items without a Steam ID (soundtracks, books,
			// wallpapers) are left alone.
			document.body.classList.add("bh_basic_style");
			const steamIds = new Map();
			let chunksRead = 0;
			function readPageData() {
				const chunks = unsafeWindow.self?.__next_f;
				if (!Array.isArray(chunks) || chunks.length === chunksRead) return;
				chunksRead = chunks.length;
				const text = chunks.map((chunk) => (typeof chunk?.[1] === "string" ? chunk[1] : "")).join("");
				for (const found of text.matchAll(/"title":"((?:[^"\\]|\\.)*)"(?:(?!"title":)[\s\S])*?"steamAppId":(\d+)/g)) {
					let title = found[1];
					try { title = JSON.parse(`"${found[1]}"`); } catch { /* keep it as written */ }
					steamIds.set(title.trim(), Number(found[2]));
				}
			}
			function processDigiphile() {
				readPageData();
				noteRule("Digiphile games with a Steam ID in the page data", steamIds.size);
				for (const img of document.querySelectorAll("img[alt]")) {
					const id = steamIds.get(img.alt.trim());
					if (!id) continue;
					const card = img.closest("div.group");
					const cover = img.parentElement;
					if (!card || !cover || card.classList.contains("bh_already_processed")) continue;
					card.classList.add("bh_already_processed");
					const match = {type: "app", id};
					recordItem(img.alt, "Digiphile's own Steam ID", match);
					markOnCover(card, cover, match);
				}
			}
			watchAllForChanges("body", processDigiphile, 1000);
			sortBundlesOf("div.group.bh_already_processed");
		},
		"difmark.com": function() {
			// Catalog pages (Steam games, other launchers, DLC): product cards matched by name, "Factorio (PC)".
			// Every card is on the page twice, for the grid view and the list view,
			// each with its own title and cover classes; both are marked.
			document.body.classList.add("bh_basic_style");
			function processDifmark() {
				markCardsByName("Difmark product cards (.catalog-card__item)", ".catalog-card__item", "Difmark card title, looked up on Steam", (card) => {
					const title = card.querySelector(".catalog-card__item-title, .product-card__title")?.textContent.trim() ?? "";
					return [card.querySelector(".catalog-card__img, .product-card__link"), bracketPlatformGameName(title), title];
				});
				// Home page cards: their own layout, with the price bar along the
				// bottom of the cover, so the Steam button sits just above it.
				markCardsByName("Difmark home page cards (.catalog-card__item-flex-wrap)", ".catalog-card__item-flex-wrap", "Difmark home page card, looked up on Steam", (card) => {
					const title = card.querySelector(".catalog-card__card-link")?.textContent.trim() ?? "";
					return [card.querySelector(".catalog-card__img-wrap-container"), bracketPlatformGameName(title), title];
				});
				// A product page ("/en/buy-cheap-<game>-<number>"): its cover
				// picture is named like its heading.
				if (/\/buy-cheap-[^/]+-\d+$/.test(location.pathname)) {
					const title = document.querySelector("h1")?.textContent.trim() ?? "";
					const name = bracketPlatformGameName(title);
					if (name) markGamePageCover(gamePageCoverByTitle(title), name, "Difmark page title, looked up on Steam", null, title);
				}
			}
			GM_addStyle(`
				.catalog-card__img-wrap-container > .bh_steamlink.bh_cover_steamlink {
					bottom: 42px;
				}
			`);
			watchAllForChanges("body", processDifmark, 1000);
		},
		"eneba.com": function() {
			// Steam key listings, search and product pages: cards found from links titled with "Steam", matched by name.
			// Eneba has no Steam IDs on the page, so items are matched by title
			// ("HELLDIVERS 2 Steam Key (PC) GLOBAL" -> "HELLDIVERS 2"). Its CSS class
			// names are generated and change between site updates, so nothing here
			// depends on them: cards are found from the product link's title
			// attribute, and the product page's game from its single <h1>, marked
			// on the cover picture named like it.
			// Eneba cards move and grow on hover, so marking never changes their
			// size or position, and the Steam button is placed absolutely inside
			// the card.
			document.body.classList.add("bh_basic_style");
			GM_addStyle(`
				.bh_eneba_card {
					position: relative;
				}
				/* Top-left, on top of the label band. (Eneba shows its wishlist
				   heart top-right on hover.) */
				.bh_eneba_card > .bh_steamlink {
					position: absolute;
					top: 0;
					left: 0;
					z-index: 7;
					line-height: 0;
				}
			`);

			const enebaGameName = keyTypeGameName;

			// Largest ancestor (up to 8 levels) that still contains only this
			// product's links and has an image.
			function findEnebaCard(link) {
				const path = new URL(link.href, location.href).pathname;
				let best = null;
				let el = link.parentElement;
				for (let i = 0; el && el !== document.body && i < 8; i++, el = el.parentElement) {
					const other = [...el.querySelectorAll("a[href]")].some((a) => {
						const url = new URL(a.href, location.href);
						return url.origin === location.origin && url.pathname !== path;
					});
					if (other) break;
					if (el.querySelector("img")) best = el;
				}
				return best;
			}

			function processEneba() {
				// Product cards (store, search, home page rows)
				const links = document.querySelectorAll("a[title][href]");
				noteRule("Eneba product links (a[title])", links.length);
				for (const link of links) {
					if (link.closest(".bh_eneba_card.bh_already_processed")) continue;   // card already handled
					const name = enebaGameName(link.title);
					if (!name) continue;
					const card = findEnebaCard(link);
					if (!card || card.classList.contains("bh_already_processed")) continue;
					card.classList.add("bh_already_processed", "bh_eneba_card");
					makeCard(card);
					markRegion(card, card, link.title);
					lookUpAndMark(card, name, "Eneba card title, looked up on Steam", (match) => {
						markMatch(card, match, (steamLink) => card.appendChild(steamLink));
					});
				}
				// Product page: its cover picture (named like the title), matched
				// by the title.
				const title = document.querySelector("h1")?.textContent.trim() ?? "";
				const name = title && enebaGameName(title);
				if (name) markGamePageCover(gamePageCoverByTitle(title), name, "Eneba page title, looked up on Steam", null, title);
			}

			watchAllForChanges("body", processEneba, 1000);
		},
		"fanatical.com": function() {
			// Bundle, pick-and-mix and game pages: Steam IDs from Fanatical's own product data. Deals, home and listing pages: names looked up on Steam.
			document.body.classList.add("bh_basic_style");
			GM_addStyle(`
				/* Steam button: bottom-right of the cover image. The !important
				   rules beat Fanatical's ".faux-block-link a { position: relative }",
				   which would put the button back in the card's flow and make
				   marked cards taller than unmarked ones. */
				.cover-container > .bh_steamlink,
				.product-cover-container > .bh_steamlink {
					position: absolute !important;
					right: 4px;
					bottom: 4px;
					z-index: 7 !important;
					line-height: 0;
				}
				/* A card with no cover box found. */
				.bh_card > .bh_steamlink {
					position: absolute !important;
					bottom: 0;
					left: calc( 50% - var(--bh-steamlink-size) / 2 );
					z-index: 7 !important;
				}
				/* Order and library items: the cover is the card, so the rule
				   above would stretch the button. */
				.bh_card.bh_key_item > .bh_steamlink {
					left: auto;
					bottom: 4px;
				}
				/* Carousel cards: frame and label on the cover (the card can be
				   taller than what shows; see cardFrame), so no outline on the card
				   itself. */
				.bh_basic_style .CarouselCard.bh_owned,
				.bh_basic_style .CarouselCard.bh_wished,
				.bh_basic_style .CarouselCard.bh_ignored,
				.bh_basic_style .CarouselCard.bh_partial,
				.bh_basic_style .ProductHeader.container.bh_owned,
				.bh_basic_style .ProductHeader.container.bh_wished,
				.bh_basic_style .ProductHeader.container.bh_ignored,
				.bh_basic_style .ProductHeader.container.bh_partial {
					outline: none !important;
				}
				.ProductMediaCarousel__main > .bh_steamlink {
					position: absolute !important;
					left: auto !important;
					right: 8px;
					bottom: 8px;
					z-index: 7 !important;
					line-height: 0;
				}
			`);

			// The page's content, without the top bar and its menus. Listing pages
			// (top sellers, search) have no <main>; elsewhere <main> is inside it.
			const fanaticalContent = ".content";

			// The data hook (installFanaticalDataHook) has been running since the
			// script started; from now on, data it sees also rescans the page.
			afterFanaticalData = () => rescanSoon();

			// The hook misses Fanatical's data when the page asked for it before
			// the script started, for example in a tab opened in the background or
			// on a slow computer. Then, once the page has loaded and none of its
			// product covers has data, the script asks for that page's data itself,
			// once per page. Fanatical also changes pages without reloading; the
			// hook gets the same 2 seconds on each new page, since the page asks
			// for its data then too.
			const productCardSelector = ".bundle-game-card, .bundle-product-card, .NewPickAndMixCard, .PickAndMixCard, .ProductHeader.container";
			const fallbackRequested = new Set();
			let hookHadItsChance = false;
			let fallbackPage = location.pathname;
			let fallbackTimer = 0;
			function startFallbackTimer() {
				clearTimeout(fallbackTimer);
				hookHadItsChance = false;
				fallbackTimer = setTimeout(guard("Fanatical data fallback", () => {
					hookHadItsChance = true;
					rescanSoon();
				}), 2000);
			}
			if (document.readyState === "complete") {
				startFallbackTimer();
			} else {
				window.addEventListener("load", guard("Fanatical data fallback", startFallbackTimer));
			}

			// The bundle list's own sections ("/bundle/games", "/bundle/all", …)
			// aren't a bundle.
			const bundleListSections = /^(all|games|mystery|books|other|software|comics)$/;
			function pageDataUrl() {
				const parts = location.pathname.match(/^\/[^/]+\/(bundle|pick-and-mix|game)\/([^/]+)/);
				if (!parts || (parts[1] === "bundle" && bundleListSections.test(parts[2]))) return null;
				const api = parts[1] === "pick-and-mix" ? "pick-and-mix" : "products-group";
				return `/api/${api}/${parts[2]}/en`;
			}

			async function requestMissedPageData() {
				if (location.pathname !== fallbackPage) {
					fallbackPage = location.pathname;
					startFallbackTimer();
					return;
				}
				if (!hookHadItsChance) return;
				const url = pageDataUrl();
				if (!url || fallbackRequested.has(url)) return;
				const shown = [...covers].filter(([img]) => img.closest(productCardSelector));
				if (!shown.length || shown.some(([, cover]) => fanaticalCoverMap.has(cover))) return;

				fallbackRequested.add(url);
				const before = fanaticalCoverMap.size;
				try {
					requestCounts.fanatical++;
					const response = await fetch(url);
					if (!response.ok) throw new Error(`HTTP ${response.status}`);
					rememberFanaticalData(await response.json());
				} catch (error) {
					debugState.fanatical_data_fallback = `${url} failed (${error})`;
					debugLog.add("site", `the hook missed this page's data; requesting ${url} failed (${error})`);
					return;
				}
				debugState.fanatical_data_fallback = `${url}: ${fanaticalCoverMap.size - before} covers with Steam data`;
				debugLog.add("site", `the hook missed this page's data; requested ${url}: ${fanaticalCoverMap.size - before} covers with Steam data`);
				rescanSoon();
			}

			// Where a card's frame and label go: the card, except carousel cards
			// (deals and home page). Those can be taller than what shows, with
			// their details hidden until hover, so a frame on the card hung below
			// it; they get it on their cover box instead.
			// A game page's header (title, media, price and buttons) is marked on
			// its main media box only, like a card's cover, and never filtered.
			function cardFrame(card) {
				if (card.matches(".ProductHeader.container")) {
					card.classList.add("bh_game_page");
					return card.querySelector(".ProductMediaCarousel__main") ?? card;
				}
				return card.querySelector(".CarouselCard__coverContainer") ?? card;
			}

			// The Steam button goes bottom-right on the cover image, on every kind
			// of card: .cover-container on bundle pages, the
			// .product-cover-container around the image on listing cards (grid,
			// flash deals, carousels), and a game page's main media box.
			function placeSteamLink(card, link) {
				const cover = card.matches(".ProductHeader.container") ? card.querySelector(".ProductMediaCarousel__main") : card.querySelector(".cover-container") ?? card.querySelector(".product-cover-container");
				if (cover && getComputedStyle(cover).position === "static") cover.style.position = "relative";
				(cover ?? card).append(link);
			}

			// Marks a card from its match: the frame and label where cardFrame
			// says, the Steam button where placeSteamLink does.
			function frameAndMark(card, match) {
				makeCard(cardFrame(card));
				markMatch(card, match, (link) => placeSteamLink(card, link));
			}

			const cardSelector = ".bundle-game-card, .bundle-product-card, .card, .HitCard, .CarouselCard, .header-content-container, .NewPickAndMixCard, .PickAndMixCard, .ProductHeader.container";
			const bundleLinkSelector = "a[href*='/bundle/'], a[href*='/pick-and-mix/']";

			// The Steam ID can be used as given: there is one, and it isn't a
			// package ID that needs checking on Steam.
			function usableSteamId(product) {
				return product?.steam?.id && !needsSteamIdCheck(product.steam);
			}

			// Products without a usable Steam ID: collections and 2-in-1s with no
			// ID of their own, and package IDs that need checking on Steam.
			function markProductsNeedingLookup() {
				for (const [img, cover] of covers) {
					const product = fanaticalCoverMap.get(cover);
					if (!product || usableSteamId(product)) continue;
					const card = img.closest(cardSelector);
					if (!card || card.classList.contains("bh_already_processed")) continue;
					// Whole bundles (cards linking to a bundle page) aren't products.
					if (card.querySelector(bundleLinkSelector)) continue;
					card.classList.add("bh_already_processed");
					const picture = cardPicture.get(card);
					const source = product.steam?.id
						? "Fanatical's package ID, checked on Steam"
						: "Fanatical product without a Steam ID: its contents, or its name looked up on Steam";
					resolveProduct(fanaticalProduct(product)).then((match) => {
						recordItem(product.name, source, match);
						if (match && cardShows(card, picture)) frameAndMark(card, match);
					}).catch(onLookupError(card, product.name, source));
				}
			}

			// Cards with no Steam data at all, on pages that aren't one bundle,
			// pick-and-mix or game (the deals page, store listings): Fanatical
			// fills these from its search answers, which have no Steam IDs, so
			// they're looked up on Steam by name. The name comes from those
			// answers, or else from the cover's "Product cover for …" text.
			// When the name finds nothing, or only a guessed edition, the card's
			// own product data (Fanatical's exact Steam ID) decides instead.
			// Waiting for the hook's 2 seconds keeps product data that's still
			// on its way from being overtaken by a name lookup.
			function slugFromCard(card) {
				const href = card.querySelector('a[href*="/game/"], a[href*="/dlc/"]')?.getAttribute("href") ?? "";
				return /\/(?:game|dlc)\/([^/?#]+)/.exec(href)?.[1] ?? "";
			}

			// A listed bundle (a card linking to "/bundle/<slug>": an anthology, a
			// game with its DLC) is the games inside it, from its own product data,
			// as a pack. Left unmarked, the filter couldn't tell what it is, and
			// "Wishlist only" left these cards alone while hiding everything else.
			// Pick-and-mix bundles too ("/pick-and-mix/<slug>": their games from
			// that bundle's own data). Marked like a pack: "OWNED 3/7", and a grey
			// "OWNED 0/7" when you own none (asBundle), each game counted once.
			function markListedBundle(card, name) {
				const href = card.querySelector(bundleLinkSelector)?.getAttribute("href") ?? "";
				const [, kind, slug] = /\/(bundle|pick-and-mix)\/([^/?#]+)/.exec(href) ?? [];
				if (!slug) return;
				card.classList.add("bh_already_processed");
				const picture = cardPicture.get(card);
				const source = "Fanatical bundle on a listing: the games inside it, from its product data";
				const contents = (nested) => lookupFanaticalContents(slug, nested, kind === "pick-and-mix");
				// A mystery bundle lists no games, and its name is no game.
				resolveProduct({name: isNotAGame(name) ? "" : name, contents}).then((found) => {
					const match = asBundle(found);
					recordItem(name || slug, source, match);
					markListedCard(card, picture, match);
				}).catch(onLookupError(card, name || slug, source));
			}

			// The end of a listed card's lookup: marked, or noted as unmatched for
			// the filter; left alone when it shows another game by now.
			function markListedCard(card, picture, match) {
				if (!cardShows(card, picture)) return;
				if (match) {
					frameAndMark(card, match);
					return;
				}
				card.classList.add("bh_nomatch");
				filterCard(card);
			}

			function markListedProducts() {
				if (pageDataUrl() || !hookHadItsChance) return;
				for (const [img, cover] of covers) {
					if (fanaticalCoverMap.has(cover)) continue;
					const card = img.closest(cardSelector);
					if (!card || card.classList.contains("bh_already_processed")) continue;
					const listed = fanaticalListedProducts.get(cover);
					const name = listed?.name ?? (img.alt.startsWith("Product cover for ") ? img.alt.slice("Product cover for ".length).trim() : "");
					if (card.querySelector(bundleLinkSelector)) {
						markListedBundle(card, name);
						continue;
					}
					if (listed && listed.type !== "game" && listed.type !== "dlc") continue;
					if (!name) continue;
					card.classList.add("bh_already_processed");
					const picture = cardPicture.get(card);
					const slug = listed?.slug ?? slugFromCard(card);
					let source = "Fanatical listing without Steam data, name looked up on Steam";
					resolveName(name).then(async (byName) => {
						let match = byName;
						if ((!match || match.edition) && slug) {
							const exact = await lookupFanaticalProduct(slug);
							if (exact) {
								match = exact;
								source = "Fanatical's product data (its Steam ID)";
							}
						}
						recordItem(name, source, match);
						markListedCard(card, picture, match);
					}).catch(onLookupError(card, name, source));
				}
			}

			// Fanatical keeps its card boxes when it changes pages (its paging,
			// sorting, filters) and only swaps the game inside them, so a card
			// could keep the last game's marking, Steam button and hiding. Each
			// card's game is its cover picture: a card checked for one picture
			// that now shows another is forgotten and checked again, and an
			// answer still on its way for the old one is dropped (cardShows).
			const cardPicture = new WeakMap();
			const pictureOf = (card) => covers.get(card.querySelector("img.img-full[srcset]")) ?? "";
			const cardShows = (card, picture) => cardPicture.get(card) === picture;

			function forgetSwappedCards() {
				let forgotten = 0;
				for (const card of document.querySelectorAll(`${fanaticalContent} .bh_already_processed`)) {
					if (!card.matches(cardSelector) || !cardPicture.has(card)) continue;
					const now = pictureOf(card);
					if (!now || now === cardPicture.get(card)) continue;
					for (const element of [card, ...card.querySelectorAll(".bh_card, .bh_checked")]) {
						element.classList.remove(...[...element.classList].filter((css) => css.startsWith("bh_")));
						element.style.removeProperty("--bh-label");
					}
					card.querySelectorAll("bh-frame, bh-label, .bh_steamlink").forEach((node) => node.remove());
					filterBox(card).classList.remove("bh_filtered");
					filterActions.delete(card);
					unsureItems.delete(card);
					cardPicture.delete(card);
					forgotten++;
				}
				if (forgotten) {
					debugLog.add("site", `${forgotten} cards now show another game (Fanatical changed pages): checked again`);
					schedulePanelUpdate();
					schedulePageFill();
				}
				// Cards about to be checked: the picture they're checked for.
				for (const [img, cover] of covers) {
					const card = img.closest(cardSelector);
					if (card && !card.classList.contains("bh_already_processed")) cardPicture.set(card, cover);
				}
			}

			// The cover pictures in the page's content, each with its file name
			// (the key to Fanatical's data), read once at the start of each scan.
			let covers = new Map();

			function scanPage() {
				covers = new Map([...document.querySelectorAll(`${fanaticalContent} img.img-full[srcset]`)].map((img) => [img, filenameFromURL(img.src)]));
				forgetSwappedCards();
				markElements({
					rootSelector: fanaticalContent,
					itemSelector: "img.img-full[srcset]",
					itemStringExtractor: (img) => {
						const product = fanaticalCoverMap.get(covers.get(img));
						if (!usableSteamId(product)) {
							return "";
						}
						return `/${product.steam.type}/${product.steam.id}`;
					},
					closestSelector: cardSelector,
					addSteamLinkFunc: (item, closest, link) => {
						makeCard(cardFrame(closest));
						placeSteamLink(closest, link);
					},
				});
				markProductsNeedingLookup();
				markListedProducts();
				requestMissedPageData().catch(logFailure("Fanatical data fallback"));
			}
			const rescanSoon = throttle(guard("page scan", scanPage), 500);

			// Fanatical rewrites its page all the time, so the whole body is
			// watched; scans run at most every 2 seconds.
			watchAllForChanges("body", scanPage, 2000);

			// Order pages ("/orders/<id>"): Redeem buttons for revealed Steam keys
			// (setting "redeem_keys"). Each item's revealed key is in a read-only
			// field; Steam keys are the ones Fanatical links to Steam's
			// activation page. A key revealed while the page is open gets its
			// button on the next scan.
			function processFanaticalKeys() {
				if (!getSetting("redeem_keys") || !/\/orders\/[^/]+/.test(location.pathname)) return;
				// The key comes from the "Redeem on Steam" link (registerkey?key=…),
				// else from the field. A key revealed while the page is open can
				// be filled in after its box appears, with no change the page
				// watcher sees; addRedeemButtons checks such a box again.
				const keys = [];
				for (const container of document.querySelectorAll("article.new-order-item .key-revealed-container")) {
					const link = container.querySelector('a[href*="store.steampowered.com/account/registerkey"]');
					if (!link) continue;
					const key = new URL(link.href, location.href).searchParams.get("key") || container.querySelector("input.key-input-field")?.value || "";
					keys.push({key, after: container, name: container.closest("article")?.querySelector(".game-name")?.textContent ?? ""});
				}
				const heading = [...document.querySelectorAll("section.single-order h2")].find((h) => /order items/i.test(h.textContent));
				addRedeemButtons(keys, heading);
			}
			redeemerRescan = processFanaticalKeys;
			watchAllForChanges("body", processFanaticalKeys, 1000);

			// Pick-and-mix pages: wishlisted games first, owned ones last, the
			// rest between them in Fanatical's order. Fanatical lays its cards
			// out in rows of two or three, each row its own flex box, so the
			// rows are let go (display: contents) and their columns flow in
			// the list itself, where CSS order sorts them. Nothing is moved in
			// the page, which Fanatical's React draws. A card marked later
			// moves when its marking arrives.
			GM_addStyle(`
				section.PickAndMixHits.bh_sorted { display: flex; flex-wrap: wrap; justify-content: center; margin: 0 -12px; }
				section.PickAndMixHits.bh_sorted > .fan-grid-container { display: contents; }
				/* Fanatical's game details (the box a click on a game opens) go in
				   after the clicked game's row. With the rows let go they'd have no
				   order of their own and land at the top of the list, and Fanatical
				   would scroll up to them: they take the clicked game's order and
				   the whole width, so they open under that game as before. */
				section.PickAndMixHits.bh_sorted > :not(.fan-grid-container) { order: var(--bh-details-order, 2); flex-basis: 100%; }
			`);
			function sortPickAndMix() {
				for (const list of document.querySelectorAll("section.PickAndMixHits")) {
					list.classList.add("bh_sorted");
					// The clicked game's order, set before Fanatical opens its details.
					if (!list.dataset.bhDetails) {
						list.dataset.bhDetails = "1";
						list.addEventListener("click", (event) => {
							const column = event.target instanceof Element ? event.target.closest(".fan-grid-container > *") : null;
							if (column && list.contains(column)) list.style.setProperty("--bh-details-order", column.style.order || "2");
						}, true);
					}
					for (const column of list.querySelectorAll(":scope > .fan-grid-container > *")) {
						setSortOrder(column, column.querySelector(".PickAndMixCard, .NewPickAndMixCard"));
					}
				}
			}
			watchAllForChanges("body", sortPickAndMix, 1000);
			afterMarking.push(sortPickAndMix);
			// Bundle pages' games, each tier on its own.
			sortBundlesOf(".bundle-game-card, .bundle-product-card");

			// The games on order pages and in the Product Library (the same
			// items): whether you own them, on their covers. Steam games only.
			// Fanatical's own Steam ID when the page gave one, else the name,
			// else (nothing found, or a guessed edition) its product data.
			function markFanaticalKeyItems() {
				const items = document.querySelectorAll("article.new-order-item");
				noteRule("Fanatical order and library items (article.new-order-item)", items.length);
				for (const item of items) {
					const cover = item.querySelector(".product-cover-container");
					const name = (item.querySelector(".game-name")?.textContent ?? "").replace(/\s+/g, " ").trim().replace(/^bonus:\s*/i, "");
					if (!cover || !name || !item.querySelector(".drm-container-steam") || isNotAGame(name)) continue;
					const image = filenameFromURL(cover.querySelector("img")?.src ?? "");
					markKeyItem(cover, name, "Fanatical order item, its Steam ID or its name looked up on Steam", async () => {
						const product = fanaticalCoverMap.get(image);
						if (usableSteamId(product)) return {type: product.steam.type, id: Number(product.steam.id)};
						const byName = await resolveName(name);
						const slug = fanaticalListedProducts.get(image)?.slug;
						if ((byName && !byName.edition) || !slug) return byName;
						return await lookupFanaticalProduct(slug) ?? byName;
					});
				}
			}
			watchAllForChanges("body", markFanaticalKeyItems, 1000);

			// We don't even try matching the dropdown results from the top bar.
			// It's not reliable and doesn't work properly.
		},
		"g2a.com": function() {
			// Listings, the home page's rows and the cart: no Steam IDs anywhere,
			// matched by name. Each product's picture has the whole title in its
			// alt ("Dirt Town PC Steam Gift GLOBAL"); products for other launchers
			// and non-games (Windows keys, gift cards, menu pictures) are left
			// alone. The card is the product's box (`data-animation`, G2A's
			// "unibox") or its list item; the cover is the picture's box. The cart
			// keeps a hidden copy of each product for phones, marked the same.
			// Class names are styling (Tailwind) or generated, so only the alt,
			// the boxes and G2A's product addresses ("…-i10000517052002") are used.
			document.body.classList.add("bh_basic_style");
			const productLink = 'a[href*="-i1000"]';
			function processG2A() {
				const pictures = [...document.querySelectorAll("img[alt]")].filter((image) => /\bsteam\s+(cd\s+)?(key|gift)\b/i.test(image.alt));
				noteRule("G2A product pictures named \"… Steam Key/Gift …\"", pictures.length);
				for (const image of pictures) {
					const card = image.closest("[data-animation], li");
					const cover = image.parentElement;
					if (!card || !cover || cover.classList.contains("bh_already_processed") || card.classList.contains("bh_already_processed")) continue;
					// A box holding several products is a row, not a card.
					if (new Set([...card.querySelectorAll(productLink)].map((link) => link.pathname)).size > 1) continue;
					const name = keyShopGameName(image.alt.trim());
					if (!name) continue;
					markKeyShopCard(card, cover, name, "G2A picture title, looked up on Steam", image.alt.trim());
				}
			}
			// A link's ::after covers the whole card (layer 1) and opens the
			// product; the Steam button goes above it.
			GM_addStyle(".bh_keyshop_card .bh_steamlink { z-index: 3 !important; }");
			watchAllForChanges("body", processG2A, 2000);
		},
		"gameboost.com": function() {
			// Key listings and game pages (the game on its cover): matched by name. No Steam IDs anywhere;
			// a card's cover picture is named with the game alone ("NBA 2K27"),
			// so no key type or region needs cleaning. Cards are links to
			// "/keys/<game>"; the store's own section links ("/keys/pc/steam")
			// have no cover and are left alone.
			document.body.classList.add("bh_basic_style");
			const sections = /^\/keys\/(pc|xbox|playstation|nintendo)(\/|$)/;
			function processGameBoost() {
				const cards = [...document.querySelectorAll('a[href*="/keys/"]')].filter((a) => !sections.test(new URL(a.href, location.href).pathname));
				noteRule("GameBoost key cards (links to /keys/<game> with a cover)", cards.length);
				for (const card of cards) {
					if (card.classList.contains("bh_already_processed")) continue;
					const img = [...card.querySelectorAll("img[alt]")].find((image) => image.alt.trim());
					const name = img?.alt.trim() ?? "";
					if (!img || !name || isNotAGame(name)) continue;
					markKeyShopCard(card, img.parentElement, name, "GameBoost card cover name, looked up on Steam");
				}
				// A game page: its cover picture (named like the title).
				const title = document.querySelector("h1")?.textContent.trim() ?? "";
				const onGamePage = /^\/keys\/[^/]+-[^/]+$/.test(location.pathname) && !sections.test(location.pathname);
				if (onGamePage && title) markGamePageCover(gamePageCoverByTitle(title), title, "GameBoost page title, looked up on Steam");
			}
			watchAllForChanges("body", processGameBoost, 1000);
		},
		"gameseal.com": function() {
			// Listings and the home page's sliders: product cards matched by name,
			// "PEAK (PC)". The menus hold hidden copies of product cards
			// (.box-megamenu), which are skipped.
			document.body.classList.add("bh_basic_style");
			const cardSelector = ".card.product-box:not(.box-megamenu)";
			function processGameSeal() {
				markCardsByName("GameSeal product cards (.product-box, not in menus)", cardSelector, "GameSeal card title, looked up on Steam", (card) => {
					const title = card.querySelector(".product-name")?.textContent.trim() ?? "";
					return [card.querySelector(".product-image-wrapper"), bracketPlatformGameName(title), title];
				});
				// A product page: the name in its heading (hidden on narrow
				// windows, still there), marked on the picture gallery.
				const heading = document.querySelector(".product-detail-main h1.product-detail-name")?.textContent.trim() ?? "";
				const name = heading && (keyTypeGameName(heading) || bracketPlatformGameName(heading));
				if (name) markGamePageCover(document.querySelector(".product-detail-main .product-detail-gallery-main"), name, "GameSeal page title, looked up on Steam", null, heading);
			}
			watchAllForChanges("body", processGameSeal, 1000);
		},
		"gamivo.com": function() {
			// Listings and search: product tiles matched by name, "Bodycam Steam Gift".
			document.body.classList.add("bh_basic_style");
			GM_addStyle(`
				/* A link over the whole tile (layer 1) opens the product. The
				   marked cover goes above it so the Steam button can be clicked,
				   and lets every other click through to that link. */
				app-product-tile app-product-cover.bh_card,
				app-product-smart-tile app-product-cover.bh_card {
					z-index: 2;
					pointer-events: none;
				}
				app-product-tile app-product-cover .bh_steamlink,
				app-product-smart-tile app-product-cover .bh_steamlink {
					pointer-events: auto;
				}
				/* SMART deals: "Buy now" fills the bottom of the picture, so the
				   Steam button goes top-right (the discount is top-left). */
				app-vertical-banner .vertical-banner__slide > .bh_steamlink.bh_cover_steamlink {
					top: 6px !important;
					bottom: auto !important;
					right: 6px !important;
					z-index: 7 !important;
				}
				/* OUT OF REGION: under the discount, top-left, for the same reason. */
				app-vertical-banner .vertical-banner__slide > bh-region {
					top: 40px;
					bottom: auto;
					border-radius: 0 4px 4px 0;
				}
			`);
			// Listing tiles (name in an h2) and the home page's larger tiles (name in an h3).
			function processGamivo() {
				markCardsByName("Gamivo product tiles (app-product-tile, app-product-smart-tile)", "app-product-tile, app-product-smart-tile", "Gamivo tile title, looked up on Steam", (card) => {
					const title = card.querySelector(".headline__name h2, .headline__name h3")?.textContent.trim() ?? "";
					return [card.querySelector("app-product-cover"), keyShopGameName(title), title];
				});
				// A product page: the name in its heading, marked on its cover.
				if (location.pathname.includes("/product/")) {
					const title = document.querySelector(".product__header h1")?.textContent.trim() ?? "";
					const name = keyShopGameName(title);
					if (name) markGamePageCover(document.querySelector(".product__cover app-product-cover"), name, "Gamivo page title, looked up on Steam", null, title);
				}
				// The SMART page's daily and monthly deals: banner tiles (no link to
				// the product), marked on their picture. Their titles end with the
				// languages and the region, not the kind of key: "Baldur's Gate 3
				// EN EU", "Warhammer 40,000: Rogue Trader EN/DE/FR/RU/ZH/ES Global".
				markCardsByName("Gamivo SMART deals (app-vertical-banner in app-daily-smart, app-monthly-smart)", "app-daily-smart app-vertical-banner, app-monthly-smart app-vertical-banner", "Gamivo SMART deal title, looked up on Steam", (banner) => {
					const title = banner.querySelector(".vertical-banner__title")?.textContent.replace(/\s+/g, " ").trim() ?? "";
					return [banner.querySelector(".vertical-banner__slide"), keyShopGameName(title) || bannerGameName(title), title];
				});
			}
			// Language codes at the end of a title, one or several: "EN", "EN/DE/FR".
			const gamivoLanguage = "(EN|DE|FR|RU|ZH|ES|IT|PL|PT|BR|JA|JP|KO|TR|CS|NL|HU|SV|DA|FI|NO|AR|TH|UA|CN|TW)";
			const gamivoLanguages = new RegExp(`\\s+${gamivoLanguage}(\\s*/\\s*${gamivoLanguage})*$`);
			function bannerGameName(title) {
				let name = title;
				for (let i = 0; i < 3; i++) name = withoutRegions(name).replace(gamivoLanguages, "").trim();
				return isNotAGame(name) ? "" : name;
			}
			watchAllForChanges("body", processGamivo, 1000);
		},
		"gg.deals": function() {
			// Deal lists, game lists and the home page: game cards matched by name.
			// gg.deals has no Steam IDs on the page; each card has the game's name
			// and type in data attributes. Its cover image sits on layer 21, so our
			// frame, label and Steam button go above it.
			// Off unless "Mark games on gg.deals" is on: gg.deals marks owned and
			// wishlisted games itself for a linked Steam account.
			if (!getSetting("site_gg_deals")) {
				debugLog.add("site", "gg.deals is switched off in Settings (Mark games on gg.deals)");
				return;
			}
			document.body.classList.add("bh_basic_style");
			GM_addStyle(`
				.game-item .game-image.bh_card > bh-frame,
				.game-item .game-image.bh_card > bh-label {
					z-index: 22 !important;
				}
				.game-item .game-image > .bh_steamlink.bh_cover_steamlink {
					z-index: 23 !important;
				}
			`);
			function processGgDeals() {
				markCardsByName("gg.deals game cards (.game-item[data-game-title])", ".game-item[data-game-title]", "gg.deals card, looked up on Steam", (card) => {
					if (card.dataset.productType && !/^(game|dlc)$/i.test(card.dataset.productType)) return [];
					return [card.querySelector(".game-image"), card.dataset.gameTitle.trim()];
				});
				// A game page: the game's name in its header box, marked on its
				// cover; the Steam ID from the Steam reviews link beside it.
				const header = document.querySelector(".game-header-box[data-game-title]");
				if (header && location.pathname.startsWith("/game/")) {
					const match = steamAppInLink(document.querySelector("#game-info-side"));
					markGamePageCover(header.querySelector(".game-info-image"), header.dataset.gameTitle.trim(), match ? "gg.deals Steam reviews link" : "gg.deals page title, looked up on Steam", match);
				}
			}
			watchAllForChanges("body", processGgDeals, 1000);
		},
		"greenmangaming.com": function() {
			// The store: game cards matched by name. No Steam IDs on the page. The
			// store mixes several card layouts (carousels, three-up blocks, top-ten
			// lists), so a card is the largest block around a link to
			// "/games/<game>/" that holds no other game, named by its name element,
			// its picture's name or the link text. A game page's own game is marked
			// on its cover (.img-container, picture named "PDP Game"), named by the h1.
			document.body.classList.add("bh_basic_style");
			// Each link's path is worked out once per scan: finding the cards asks
			// for the same links' paths over and over.
			let gamePaths = new Map();
			const gamePath = (link) => {
				if (!gamePaths.has(link)) {
					const path = new URL(link.href, location.href).pathname;
					gamePaths.set(link, /^\/games\/[^/]+\/?$/.test(path) ? path : "");
				}
				return gamePaths.get(link);
			};
			function cardFor(link, path) {
				let card = link;
				for (let up = card.parentElement; up && up !== document.body && !up.querySelector("h1"); up = up.parentElement) {
					if ([...up.querySelectorAll('a[href*="/games/"]')].some((other) => gamePath(other) && gamePath(other) !== path)) break;
					card = up;
				}
				return card;
			}
			// A card's cover: the box holding its picture. In the top-ten lists the
			// thumbnail shares its box with the name and price, so it gets a box of
			// its own (.bh_gmg_cover) and only the thumbnail is marked.
			GM_addStyle(`
				.bh_gmg_cover {
					display: block;
					position: relative;
					flex: none;
				}
				/* The lists style every link in a row as a full-width flex box,
				   which would stretch the Steam button across the thumbnail. */
				.bh_gmg_cover > .bh_steamlink {
					display: inline-block !important;
					width: auto !important;
					left: auto !important;
					margin: 0 !important;
				}
				/* A top-ten row is framed as a whole, thinly; its small thumbnail
				   keeps a compact label and the Steam button, without a frame. */
				.bh_gmg_row {
					isolation: isolate;
				}
				.bh_gmg_row > bh-frame {
					--bh-outline-width: 2px;
				}
				.bh_gmg_row .bh_gmg_cover > bh-frame {
					display: none !important;
				}
				.bh_gmg_row .bh_gmg_cover > bh-label {
					padding: 3px 5px;
					font-size: 10px;
				}
			`);
			function coverFor(img) {
				if (!img) return null;
				const picture = img.closest("picture") ?? img;
				if (!picture.parentElement.textContent.trim()) return picture.parentElement;
				const box = document.createElement("span");
				box.className = "bh_gmg_cover";
				box.style.float = getComputedStyle(picture).float;
				picture.before(box);
				box.appendChild(picture);
				return box;
			}
			function processGmgStore() {
				gamePaths = new Map();
				const links = [...document.querySelectorAll('a[href*="/games/"]')].filter((link) => !link.closest("header, nav, footer, .bh_already_processed, #edition-list, .prod-edition-selector") && gamePath(link) && gamePath(link) !== location.pathname);
				noteRule("Green Man Gaming game cards (blocks around one /games/ link)", links.length);
				for (const link of links) {
					if (link.closest(".bh_already_processed")) continue;
					const card = cardFor(link, gamePath(link));
					const pictures = [...card.querySelectorAll("img")];
					const img = pictures.find((image) => image.alt.trim() && image.alt !== "PDP Game");
					const nameElement = [...card.querySelectorAll('.prod-name, [class*="name"], [class*="title"]')].find((el) => el.textContent.trim());
					const name = (nameElement?.textContent ?? img?.alt ?? link.textContent).trim().replace(/\s+/g, " ");
					if (!name || isNotAGame(name)) continue;
					const cover = coverFor(img ?? pictures[0]) ?? card;
					if (card.tagName === "LI" && cover !== card) {
						card.classList.add("bh_gmg_row");
						if (getComputedStyle(card).position === "static") card.style.position = "relative";
						card.append(document.createElement("bh-frame"));
					}
					markKeyShopCard(card, cover, name, "Green Man Gaming card name, looked up on Steam");
				}
				const title = document.querySelector("h1")?.textContent.trim() ?? "";
				// The page has two copies of the cover, one shown on phones and one on
				// wider screens; both are marked.
				if (/^\/games\//.test(location.pathname) && title) {
					for (const img of document.querySelectorAll('.img-container > img[alt="PDP Game"]')) markGamePageCover(img.parentElement, title, "Green Man Gaming page title, looked up on Steam");
				}
			}
			watchAllForChanges("body", processGmgStore, 1000);
		},
		"greenmangamingbundles.com": function() {
			// Bundle pages: the bundle's games matched by name, like Humble. No Steam
			// IDs on the page. Clicking a game opens Green Man Gaming's product
			// popup, from a listener that runs before the click reaches the Steam
			// button, so stopping the click there is too late. The popup announces
			// itself first (Bootstrap's cancelable "show.bs.modal"); it's cancelled
			// when the click that caused it started on a Steam button.
			document.body.classList.add("bh_basic_style");
			let steamButtonClickedAt = 0;
			window.addEventListener("click", guard("Green Man Gaming popup", (ev) => {
				if (ev.target instanceof Element && ev.target.closest(".bh_steamlink")) steamButtonClickedAt = Date.now();
			}), true);
			document.addEventListener("show.bs.modal", guard("Green Man Gaming popup", (ev) => {
				if (Date.now() - steamButtonClickedAt < 500) ev.preventDefault();
			}), true);
			function processGmgBundle() {
				markCardsByName("Green Man Gaming bundle games (figure.bundle-item)", "figure.bundle-item", "Green Man Gaming bundle game, looked up on Steam", (card) => {
					const cover = card.querySelector(".image");
					return [cover, (card.querySelector(".game-title")?.textContent ?? cover?.querySelector("img")?.alt ?? "").trim()];
				});
			}
			watchAllForChanges("body", processGmgBundle, 1000);
			sortBundlesOf("figure.bundle-item");
		},
		"hrkgame.com": function() {
			// Product pages (the game on its sidebar cover) and their card rows
			// (recommendations, other editions): matched by name. HRK has no
			// Steam IDs for its products; the ones on its pages are trailer
			// videos'. Built from saved copies of its pages, since HRK's
			// security check turns automated browsers away.
			document.body.classList.add("bh_basic_style");
			// A heading can end with the platform ("The Legend of Zelda: Ocarina
			// of Time Nintendo Switch 2") or a region ("Bus Simulator 16
			// EUROPE"); card titles can have the kind of key ("Raft Steam
			// Altergift EUROPE") or the launcher alone, in capitals ("Red Dead
			// Redemption 2 ROCKSTAR").
			const hrkPlatform = /\s+(Nintendo Switch 2|Nintendo Switch|Switch 2|Xbox Series X\|S|Xbox Series|Xbox One|PS5|PS4)$/i;
			const hrkLauncher = /\s+(ROCKSTAR|STEAM|GOG|EPIC|UBISOFT|EA APP|ORIGIN|UPLAY)$/;
			function hrkGameName(title) {
				const plain = title.replace(/\s+/g, " ").trim().replace(hrkPlatform, "").replace(hrkLauncher, "");
				const name = keyTypeGameName(plain) || withoutRegions(plain);
				return isNotAGame(name) ? "" : name;
			}
			// Card pictures are named "Buy <product> for <platform>".
			const pictureName = (img) => img?.alt.match(/^Buy (.+) for .+$/)?.[1] ?? "";
			function processHrk() {
				markCardsByName("HRK product cards (a.pcard, a.relcard)", "a.pcard, a.relcard", "HRK card title, looked up on Steam", (card) => {
					const cover = card.querySelector(".pcard__media, .relcard__media");
					const title = (card.querySelector(".pcard__title")?.textContent ?? pictureName(cover?.querySelector("img[alt]"))).replace(/\s+/g, " ").trim();
					return [cover, hrkGameName(title), title];
				});
				// A product page: the name in its heading, marked on the sidebar cover.
				if (location.pathname.includes("/product/")) {
					const title = (document.querySelector("h1.main_title")?.textContent ?? "").replace(/\s+/g, " ").trim();
					const name = hrkGameName(title);
					if (name) markGamePageCover(document.querySelector(".sidebar_container .panel_image"), name, "HRK page title, looked up on Steam", null, title);
				}
			}
			watchAllForChanges("body", processHrk, 1000);
		},
		"humblebundle.com": function() {
			// Bundle pages and the Humble Choice member page: cards matched by title.
			document.body.classList.add("bh_basic_style");
			GM_addStyle(`
				/* Humble: frame and label on the image (.bh_card), not the whole card. */
				.bh_basic_style [data-testid="bundle-item-card"].bh_owned,
				.bh_basic_style [data-testid="bundle-item-card"].bh_wished,
				.bh_basic_style [data-testid="bundle-item-card"].bh_ignored,
				.bh_basic_style [data-testid="bundle-item-card"].bh_partial,
				.bh_basic_style [data-testid="product-card"].bh_owned,
				.bh_basic_style [data-testid="product-card"].bh_wished,
				.bh_basic_style [data-testid="product-card"].bh_ignored,
				.bh_basic_style [data-testid="product-card"].bh_partial {
					outline: none !important;
				}
				[data-testid="product-thumbnail"] .bh_steamlink {
					position: absolute;
					bottom: 4px;
					right: 4px;
					z-index: 10;
				}
			`);

			// Bundle cards are named by their cover's alt text, which is the same
			// as the title under it. Humble's class names only describe styling, so
			// its data-testid attributes are used. Each card sits inside a button
			// that opens Humble's game details; the Steam button stops its click
			// there, so it doesn't open them too. Books are left alone: they aren't
			// on Steam, and one named like a game would be marked as that game.
			const bundleCardSelector = '[data-testid="bundle-item-card"]:not([data-bundle-type="books"])';
			function processBundleCards() {
				for (const card of newItems("Humble bundle cards ([data-testid=bundle-item-card], not books)", bundleCardSelector)) {
					const thumbnail = card.querySelector('[data-testid="product-thumbnail"]');
					const name = thumbnail?.querySelector("img")?.alt?.trim();
					if (!name) continue;   // the cover isn't there yet; the next scan tries again
					lookUpOnThumbnail(card, thumbnail, name, "Humble bundle card, looked up on Steam");
				}
			}

			// Looks a card's name up on Steam and marks the card: the frame, label
			// and Steam button go on its thumbnail.
			function lookUpOnThumbnail(card, thumbnail, name, source) {
				card.classList.add("bh_already_processed");
				lookUpAndMark(card, name, source, (match) => {
					makeCard(thumbnail);
					markMatch(card, match, (link) => thumbnail.appendChild(link));
				});
			}

			// The bundle lists ("/bundles", "/games", "/software"): each bundle's
			// card gets how many of its games you own ("OWNED 3/7", a grey
			// "OWNED 0/7" for none), as on its own page. The list has no games,
			// so each bundle's page is fetched once (Humble writes its game
			// cards into the page's HTML) and its games looked up by name like
			// on that page; the result is saved like any lookup. Book bundles
			// are left alone: books aren't on Steam.
			const humbleBundleLink = 'a[data-testid="product-link"][href*="/games/"], a[data-testid="product-link"][href*="/software/"], a[data-testid="product-link"][href*="/books/"]';
			function lookupHumbleBundle(path) {
				return cachedLookup(`humble-bundle:${path}`, `Humble bundle ${path}`, async () => {
					let html;
					try {
						const response = await fetch(path, {credentials: "omit"});
						if (!response.ok) throw new Error(`HTTP ${response.status}`);
						html = await response.text();
					} catch (error) {
						debugLog.add("lookup", `Humble bundle ${path}: request failed (${error}), will retry next visit`);
						return {result: null, cacheable: false};
					}
					const page = new DOMParser().parseFromString(html, "text/html");
					// Coupons ("… - 20% Off Coupon") and other things that aren't a
					// game aren't counted. The games are looked up together, so a
					// bundle doesn't wait on each in turn (Steam requests are still
					// limited by "Requests at once").
					const names = [...new Set([...page.querySelectorAll(`${bundleCardSelector} [data-testid="product-thumbnail"] img`)].map((img) => img.alt.trim()).filter(Boolean))].filter((name) => !isNotAGame(name) && !/\bcoupon\b/i.test(name));
					const found = await Promise.all(names.map((name) => resolveName(name)));
					const members = [];
					names.forEach((name, i) => {
						if (found[i]?.type === "pack") members.push(...found[i].members);
						else members.push(found[i] ? {...found[i], name} : {type: "unknown", id: 0, name});
					});
					const pack = members.length ? {type: "pack", members} : null;
					const missing = countMissingMembers(pack);
					debugLog.add("lookup", `Humble bundle ${path}: ${names.length} games inside${missing ? `, ${missing} not found on Steam` : ""}`);
					return {result: pack, cacheable: true, days: packSaveDays(pack)};
				});
			}
			function processBundleList() {
				if (document.readyState !== "complete") return;
				const cards = [...document.querySelectorAll('main [data-testid="product-card"]:not(.bh_already_processed)')].filter((card) => card.querySelector(humbleBundleLink));
				for (const card of cards) {
					const link = card.querySelector(humbleBundleLink);
					const thumbnail = card.querySelector('[data-testid="product-thumbnail"]');
					const path = new URL(link.href, location.href).pathname;
					if (!thumbnail || path.startsWith("/books/")) continue;
					card.classList.add("bh_already_processed");
					const name = card.querySelector('[data-testid="product-card-footer"] a[data-testid="product-link"]')?.textContent.trim() || path;
					const source = "Humble bundle on a list: the games on its page, looked up on Steam";
					// A first visit looks up every game of every bundle on Steam,
					// which takes a while: until its count is ready, a bundle shows
					// a grey CHECKING band, so it doesn't look like nothing happened.
					makeCard(thumbnail);
					card.classList.add("bh_none", "bh_checking");
					card.style.setProperty("--bh-label", JSON.stringify("CHECKING…"));
					const stopChecking = () => {
						card.classList.remove("bh_checking");
						if (!markedMatches.has(card)) {
							card.classList.remove("bh_none");
							card.style.removeProperty("--bh-label");
						}
					};
					lookupHumbleBundle(path).then((found) => {
						const match = asBundle(found);
						recordItem(name, source, match);
						stopChecking();
						if (!match) return;
						markMatch(card, match, (button) => thumbnail.appendChild(button));
					}).catch((error) => {
						stopChecking();
						onLookupError(card, name, source)(error);
					});
				}
			}

			// Choice titles can add the DLC that comes with the game ("Mafia: The
			// Old Country + 2 DLC Packs"); the game is what's looked up. Offers
			// that aren't games ("IGN Plus Subscription", "Get One Month of IGN
			// Plus") are skipped.
			function choiceGameName(title) {
				if (/\bmonths? of\b|\bsubscription$/i.test(title)) return "";
				return title.replace(/\s*\+\s*\d+\s+(dlc|dlcs|add-ons?|bonus)\b.*$/i, "").trim();
			}

			// This month's Choice games on the member page. Their covers have no
			// alt text, so the name is the title, the first part of the card's
			// footer. Like bundle cards, each sits inside a button that opens
			// Humble's game details.
			function processChoiceCards() {
				for (const card of newItems("Humble Choice cards ([data-testid=product-card])", '[data-testid="product-card"]')) {
					// Bundles on the bundle lists use the same card (processBundleList).
					if (card.querySelector(humbleBundleLink)) continue;
					const thumbnail = card.querySelector('[data-testid="product-thumbnail"]');
					const title = card.querySelector('[data-testid="product-card-footer"]')?.firstElementChild?.textContent.trim();
					if (!thumbnail || !title) continue;
					const name = choiceGameName(title);
					if (name) lookUpOnThumbnail(card, thumbnail, name, "Humble Choice card, looked up on Steam");
					else card.classList.add("bh_already_processed");
				}
			}

			// A store product page ("/store/<game>"): no h1, so the name is the
			// page title ("<game> | Humble Bundle"); marked on the picture in the
			// purchase box, which is named like it. The store's own sections
			// ("/store/search", "/store/promo/…") have more than one part or are
			// listed here.
			const storeSections = /^\/store\/(search|promo|c|sale|top-sellers|new-releases|coming-soon|on-sale|free)\b/;
			// Humble's store pages are React pages built from the server's HTML;
			// changing that HTML before React has taken it over makes React throw
			// it away and draw the page again (React error #418), so the page is
			// left alone until it has finished loading.
			function processStorePage() {
				if (document.readyState !== "complete") return;
				if (!/^\/store\/[^/]+\/?$/.test(location.pathname) || storeSections.test(location.pathname)) return;
				const title = document.title.replace(/\s*\|\s*Humble Bundle\s*$/i, "").trim();
				if (title && title !== document.title) markGamePageCover(gamePageCoverByTitle(title), title, "Humble store page title, looked up on Steam");
			}

			// A library item ("/home/library/<id>", before December 2026
			// "/home/library/content/<id>"): each Steam game gets a badge under
			// its name (owned or not, revealed or not), and each revealed Steam
			// key Redeem and Copy (setting "redeem_keys"). The page has no lasting
			// class names; a game's row holds Humble's platform icons, marked
			// "Steam", its name right after them, and its buttons: one showing
			// the key (it copies it) once revealed. A row is the nearest box with
			// buttons and only one game in it: a game with no buttons left (a key
			// redeemed elsewhere) mustn't take its neighbour's.
			// The Library itself ("/home/library"): the same rows, as links to the
			// items, with no keys; they get the badge too. Names there can end
			// with the platform: "Atelier Lulua ~The Scion of Arland (Steam)".
			const libraryItem = /^\/home\/library(\/(content\/)?[0-9a-f-]{36})?\/?$/i;
			function processLibraryKeys() {
				if (document.readyState !== "complete" || !libraryItem.test(location.pathname)) return;
				const keys = [];
				for (const icons of document.querySelectorAll('main [data-testid="platform-icons"]')) {
					if (!icons.querySelector('[aria-label="Steam"]')) continue;
					const nameBox = icons.nextElementSibling;
					const shownName = (nameBox?.firstElementChild?.textContent ?? "").replace(/\s+/g, " ").trim();
					if (!shownName) continue;
					markKeyItemBadge(nameBox.firstElementChild, withoutRegions(shownName.replace(/\s*\((steam|pc)\)\s*$/i, "")), "Humble library item, its name looked up on Steam");
					let row = icons.parentElement;
					while (row && row.tagName !== "MAIN" && !row.querySelector("button")) row = row.parentElement;
					if (!row || row.tagName === "MAIN" || row.querySelectorAll('[data-testid="platform-icons"]').length > 1) continue;
					const key = [...row.querySelectorAll("button")].map((button) => button.textContent.trim()).find((text) => steamKeyPattern.test(text));
					if (key) keys.push({key, after: row, name: shownName});
				}
				if (getSetting("redeem_keys")) addRedeemButtons(keys, document.querySelector("main h1"), "bh_redeem_humble");
			}
			redeemerRescan = processLibraryKeys;
			// The row goes under the key's own row, on the right like the key,
			// inside the card's padding.
			GM_addStyle(".bh_redeem.bh_redeem_humble { justify-content: flex-start; flex-direction: row-reverse; margin: 0; padding: 0 16px 12px; }");

			const processPage = () => {
				processBundleCards();
				processBundleList();
				processChoiceCards();
				processStorePage();
				processLibraryKeys();
			};
			processPage();
			watchAllForChanges("body", processPage, 2000);
			// Bundle pages' games, each tier on its own.
			sortBundlesOf(bundleCardSelector);
		},
		"indiegala.com": function() {
			// Store tiles and game pages: Steam app IDs in data-prod-id and the game
			// page's address ("/store/game/<name>/<app ID>"). Bundle pages: covers.
			document.body.classList.add("bh_basic_style");
			// IndieGala adds a suffix to some IDs: a region ("1963680_us") is the
			// same game, anything else is an edition of it ("2916700_deluxe"),
			// partly owned when the game is owned.
			function indieGalaMatch(prodId) {
				const [, id, suffix] = /^(\d+)(?:_(\w+))?$/.exec(prodId ?? "") ?? [];
				if (!id) return null;
				if (!suffix || /^(us|eu|uk|row|ww|global|na|latam|asia|ru|cis|tr|ar|br|in)$/i.test(suffix)) return {type: "app", id: Number(id)};
				return {type: "app", id: Number(id), edition: true};
			}
			// Game page: marked on its cover art (the side column's figure).
			const gamePageMatch = indieGalaMatch(/^\/store\/game\/[^/]+\/([^/?#]+)/.exec(location.pathname)?.[1]);
			if (gamePageMatch) {
				const title = document.querySelector(".store-product-header-flex h1")?.textContent.trim() ?? "";
				markGamePageCover(document.querySelector(".store-product-contents-aside-inner figure"), title, "Steam ID in the page address", gamePageMatch);
			}
			GM_addStyle(`
				.main-list-results-item figcaption {
					background: transparent;
				}
				.main-list-results-item-margin {
					background: #FFF;
				}
				a.main-list-results-item-add-to-cart {
					left: calc( 2 * 10px + var(--bh-steamlink-size) );
					width: auto;
					right: 10px;
				}
			`);
			// Store and search tiles.
			watchAllForChanges("body", function() {
				markElements({
					itemSelector: ".main-list-results-item-margin a[data-prod-id]",
					itemStringExtractor: (a) => indieGalaMatch(a.dataset.prodId),
					itemNameExtractor: (a) => a.dataset.prodTitle,
					closestSelector: ".main-list-results-item-margin",
					addSteamLinkFunc: (item, closest, link) => {
						closest.querySelector("div.flex").insertAdjacentElement("afterbegin", link);
					},
				});
			});
			GM_addStyle(`
				.bundle-page-tier-item-outer figcaption {
					background: transparent;
				}
				.bundle-page-tier-item-outer {
					background: #FFF;
				}
			`);
			// Bundle games: IndieGala serves their covers from its own CDN, named by
			// the Steam app ID ("bundle_games/20261118/5013790.jpg"; the same game's
			// pictures from Steam's server carry that ID). Covers still on Steam's
			// server keep their ID in the address as before. The Steam button goes
			// bottom-right on the cover.
			GM_addStyle(`
				.bundle-page-tier-item-outer figure {
					position: relative;
				}
				.bundle-page-tier-item-outer figure > .bh_steamlink {
					position: absolute;
					right: 4px;
					bottom: 4px;
					z-index: 10;
					line-height: 0;
				}
			`);
			markElements({
				rootSelector: ".bundle-page-tier-games",
				itemSelector: "img.img-fit",
				itemStringExtractor: (img) => {
					const id = (img.getAttribute("src") ?? "").match(/\/bundle_games\/\d+\/(\d+)\.\w+/)?.[1];
					return id ? `/app/${id}` : img.src;
				},
				closestSelector: ".bundle-page-tier-item-outer",
				addSteamLinkFunc: (item, closest, link) => {
					item.closest("figure")?.append(link);
				},
			});
			sortBundlesOf(".bundle-page-tier-item-outer");
			GM_addStyle(`
				.header-search .results .results-item a,
				.header-search .results .results-item .price .final-color-off {
					background: transparent;
					color: inherit;
				}
			`);
			watchAllForChanges(".header-search .results", function() {
				markElements({
					rootSelector: ".header-search .results",
					itemSelector: "a[data-prod-id]",
					itemStringExtractor: (a) => "/app/" + a.dataset.prodId,
					closestSelector: ".results-item",
					addSteamLinkFunc: (item, closest, link) => {
						closest.querySelector("div.flex").insertAdjacentElement("afterbegin", link);
					},
				});
			});
		},
		"isthereanydeal.com": function() {
			// Deal lists: one row per game, matched by name. IsThereAnyDeal has its
			// own game IDs, not Steam's. The thumbnail is covered by its own
			// waitlist, collection and ignore buttons, so the whole row gets the
			// outline (like the table sites) and the Steam button goes after the
			// title.
			// Off unless "Mark games on IsThereAnyDeal" is on: it has its own
			// collection, waitlist and ignore marking.
			if (!getSetting("site_isthereanydeal")) {
				debugLog.add("site", "IsThereAnyDeal is switched off in Settings (Mark games on IsThereAnyDeal)");
				return;
			}
			document.body.classList.add("bh_basic_style");
			GM_addStyle(`
				.row[data-gid] .title .bh_steamlink {
					display: inline-block;
					margin-left: 6px;
					vertical-align: middle;
					line-height: 0;
				}
			`);
			function processItad() {
				for (const row of newItems("IsThereAnyDeal rows (.row[data-gid])", ".row[data-gid]")) {
					const title = row.querySelector(".title");
					const name = title?.textContent.trim();
					if (!name) continue;
					row.classList.add("bh_already_processed");
					lookUpAndMark(row, name, "IsThereAnyDeal row, looked up on Steam", (match) => {
						markMatch(row, match, (link) => title.appendChild(link));
					});
				}
				// A game page ("/game/<game>/info/" and its other tabs): the name
				// in the heading, marked on the box art; the Steam ID from the
				// Steam reviews link on the page.
				if (/^\/game\/[^/]+\//.test(location.pathname)) {
					const page = document.querySelector(".gamepage");
					const name = document.querySelector("h1")?.textContent.trim() ?? "";
					const boxArt = document.querySelector('img[alt="Boxart"]')?.parentElement;
					const match = steamAppInLink(page);
					if (name) markGamePageCover(boxArt, name, match ? "IsThereAnyDeal Steam reviews link" : "IsThereAnyDeal page title, looked up on Steam", match);
				}
			}
			watchAllForChanges("body", processItad, 1000);
		},
		"itch.io": function() {
			// Browse, sale and creator pages ("name.itch.io"): game cells matched by title. The title is the link in
			// .game_title, next to the price tag. Some titles start with an
			// invisible zero-width space, which would end up in the Steam search.
			document.body.classList.add("bh_basic_style");
			GM_addStyle(`
				.bh_basic_style .game_cell.bh_owned   { outline: 3px solid var(--bh-color); outline-offset: -3px; }
				.bh_basic_style .game_cell.bh_wished  { outline: 3px solid var(--bh-color); outline-offset: -3px; }
				.bh_basic_style .game_cell.bh_ignored { outline: 3px solid var(--bh-color); outline-offset: -3px; }
				.game_cell .game_thumb > .bh_steamlink {
					position: absolute;
					bottom: 4px;
					right: 4px;
					z-index: 10;
				}
			`);

			function processItchTiles() {
				for (const tile of newItems("itch.io tiles (.game_cell)", ".game_cell")) {
					const title = tile.querySelector(".game_title > a.title")?.textContent.replace(/[​-‍﻿]/g, "").trim();
					if (!title) continue;
					tile.classList.add("bh_already_processed");
					lookUpAndMark(tile, title, "itch.io title, looked up on Steam", (match) => {
						markMatch(tile, match, (link) => tile.querySelector(".game_thumb")?.appendChild(link));
					});
				}
				processItchGamePage();
			}

			// A game page (itch:path "games/<id>"): the title in h1.game_title,
			// marked on the page's header (its banner picture, or the title
			// alone when there's no banner).
			function processItchGamePage() {
				if (!/^games\//.test(document.querySelector('meta[name="itch:path"]')?.content ?? "")) return;
				const title = document.querySelector("h1.game_title")?.textContent.replace(/[​-‍﻿]/g, "").trim();
				if (title) markGamePageCover(document.querySelector("#header"), title, "itch.io page title, looked up on Steam");
			}

			watchAllForChanges("body", processItchTiles, 2000);
		},
		"kinguin.net": function() {
			// Listings, search and the home page's rows: product cards matched by
			// name. Kinguin has no Steam IDs on the page; its class names are
			// generated, so only its data-cy and data-testid attributes are used.
			// Listing and catalogue cards (grid or list view) have the name in an
			// h3 holding the product link; some carry data-cy="productCard", some
			// (/steam-games) don't, so the card is found from that link: the
			// nearest ancestor with the cover image. Home page cards are links with
			// a data-testid like "recommended-product-…", the name in a
			// carousel-item-product-name and the cover in the box just before it.
			// In grid view the cover is a flex box and its image gets layer 2, which
			// would hide the frame and label; they go on layer 2 as well (after the
			// image, so above it), under the discount badge (layer 3).
			document.body.classList.add("bh_basic_style");
			GM_addStyle(`
				.bh_keyshop_card .bh_card > bh-frame,
				.bh_keyshop_card .bh_card > bh-label {
					z-index: 2;
				}
			`);
			function kinguinCard(titleLink) {
				let card = titleLink.closest("h3");
				for (let i = 0; i < 5 && card && !card.querySelector("img"); i++) card = card.parentElement;
				return card?.querySelector("img") ? card : null;
			}
			function processKinguin() {
				const titleLinks = document.querySelectorAll('h3 a[href*="/category/"]');
				noteRule("Kinguin product cards (h3 product links)", titleLinks.length);
				for (const titleLink of titleLinks) {
					const card = kinguinCard(titleLink);
					if (!card || card.classList.contains("bh_already_processed")) continue;
					const cover = card.querySelector("img").parentElement;
					const title = titleLink.closest("h3").textContent.trim();
					const name = keyShopGameName(title);
					if (!name) continue;
					markKeyShopCard(card, cover, name, "Kinguin card title, looked up on Steam", title);
				}
				markCardsByName("Kinguin home page cards (a[data-testid*=-product-])", 'a[data-testid*="-product-"]', "Kinguin home page card, looked up on Steam", (card) => {
					const nameElem = card.querySelector('[data-testid="carousel-item-product-name"]');
					const cover = nameElem?.parentElement?.previousElementSibling;
					const title = nameElem?.textContent.trim() ?? "";
					return [cover?.querySelector("img") && cover, keyShopGameName(title), title];
				});
				// A product page ("/category/<number>/<name>"): its gallery's
				// pictures are all named like the heading; marked on the gallery's
				// window (.slider-frame). Before the gallery has loaded, a fade-in
				// copy of the first picture is shown, and marked meanwhile.
				if (/^\/category\/\d+\//.test(location.pathname)) {
					const title = document.querySelector("h1")?.textContent.trim() ?? "";
					const name = keyShopGameName(title);
					const gallery = [...document.querySelectorAll(".slider-frame")].find((frame) => [...frame.querySelectorAll("img[alt]")].some((img) => img.alt.trim() === title));
					if (name) markGamePageCover(gallery ?? gamePageCoverByTitle(title), name, "Kinguin page title, looked up on Steam", null, title);
				}
			}
			watchAllForChanges("body", processKinguin, 1000);
		},
		"sgtools.info": function() {
			// "Last bundled" and "last free": game cards whose cover links to the
			// game's Steam page. Marked on the cover like the key shops' cards.
			document.body.classList.add("bh_basic_style");
			function processSgTools() {
				for (const card of newItems("SGTools game cards (.game-card)", ".game-card")) {
					const cover = card.querySelector(".game-card__cover");
					const match = steamMatchIn(card.querySelector(".game-card__cover-link")?.href ?? "");
					if (!cover || !match) continue;
					card.classList.add("bh_already_processed");
					recordItem(card.querySelector(".game-card__name")?.textContent.trim(), "Steam ID in the card's link", match);
					markOnCover(card, cover, match);
				}
			}
			watchAllForChanges("body", processSgTools, 1000);
		},
		"steamdb.info": function() {
			// Steam links in tables and app lists (guessed selectors, never checked live).
			document.body.classList.add("bh_basic_style");
			markBySteamHref("body", "tr, .app, li");
		},
		"steamgifts.com": function() {
			// Giveaways (app ID in the thumbnail image), and tables and other Steam links.
			document.body.classList.add("bh_basic_style");
			GM_addStyle(`
				.page__outer-wrap {
					text-shadow: none;
				}
			`);
			GM_addStyle(`
				.giveaway__heading > * {
					order: 2;
				}
				.giveaway__heading > .giveaway__icon {
					order: 1;
				}
				.bh_owned   .giveaway__summary .giveaway__heading > *,
				.bh_wished  .giveaway__summary .giveaway__heading > *,
				.bh_ignored .giveaway__summary .giveaway__heading > *,
				.bh_owned   .giveaway__summary .giveaway__columns > *,
				.bh_wished  .giveaway__summary .giveaway__columns > *,
				.bh_ignored .giveaway__summary .giveaway__columns > * {
					color: inherit;
				}
			`);
			markElements({
				rootSelector: ".page__inner-wrap",
				itemSelector: "a.giveaway_image_thumbnail[style]",
				itemStringExtractor: (a) => a.style.backgroundImage,
				closestSelector: ".giveaway__row-inner-wrap",
			});
			GM_addStyle(`
				.bh_owned   .table__column__heading,
				.bh_wished  .table__column__heading,
				.bh_ignored .table__column__heading {
					color: inherit;
				}
			`);
			markElements({
				rootSelector: ".table",
				itemSelector: "a[href*='store.steampowered.com/']",
				itemStringExtractor: (a) => a.href,
				closestSelector: ".table__row-outer-wrap",
			});
			markElements({
				itemSelector: "a[href*='store.steampowered.com/'], a[href*='steamcommunity.com/']",
				itemStringExtractor: (a) => a.href,
			});
		},
		"steamground.com": function() {
			// Steam links on store pages.
			document.body.classList.add("bh_basic_style");
			GM_addStyle(`
				.bh_owned .inner__slider,
				.bh_wished .inner__slider,
				.bh_ignored .inner__slider {
					background-color: transparent;
				}
			`);
			markElements({
				rootSelector: ".content_inner",
				itemSelector: "a[href*='store.steampowered.com/']",
				itemStringExtractor: (a) => a.href,
				closestSelector: ".content_inner",
			});
			GM_addStyle(`
				.wholesale-card_info_about {
					display: inline-block;
					position: static;
				}
			`);
		},
		"tiltify.com": function() {
			document.body.classList.add("bh_basic_style");
			// Every Tiltify address, subdomains too (events get their own, like
			// jinglejam.tiltify.com). Game cards: each is a link to the game's
			// Steam page, with its picture as a background and its name in the
			// first line of text; the class names are generated, so none are
			// used. Checked on Jingle Jam 2026's games collection.
			function processTiltify() {
				const cards = [...document.querySelectorAll('a[href*="store.steampowered.com/app/"], a[href*="store.steampowered.com/sub/"]')].filter((link) => !link.classList.contains("bh_steamlink") && link.querySelector(":scope > div p"));
				noteRule("Tiltify game cards (links to Steam with a name)", cards.length);
				for (const card of cards) {
					if (card.classList.contains("bh_already_processed")) continue;
					const match = steamMatchIn(card.href);
					if (!match) continue;
					card.classList.add("bh_already_processed");
					recordItem(card.querySelector("p").textContent, "Steam ID in the card's link", match);
					markOnCover(card, card, match);
				}
				// Other Steam links, on reward cards (guessed selectors, never
				// checked live); not the cards above or our own Steam buttons.
				const otherLink = ":not(.bh_already_processed):not(.bh_steamlink)";
				markElements({
					itemSelector: `a[href*="store.steampowered.com/app/"]${otherLink}, a[href*="store.steampowered.com/sub/"]${otherLink}`,
					closestSelector: ".reward-card, article, li",
				});
			}
			watchAllForChanges("body", processTiltify, 1000);
			// Its games collection, a bundle you get for donating.
			sortBundlesOf('a.bh_already_processed[href*="store.steampowered.com/"]');
		},
		"steampeek.hu": function() {
			// Similar-game lists ("/?appid=<id>"): every game is an
			// article.lister_item_cont with its Steam ID in data-appid (the game
			// asked about first, then its similar games, ads among them).
			// Marked on its screenshot slider (.lister_item_thumb_slider), with
			// the Steam button there. Checked 2027-01-01.
			document.body.classList.add("bh_basic_style");
			// The screenshot is drawn on top of the slider after everything
			// else in it, so the frame and label are lifted above it.
			GM_addStyle(".lister_item_thumb_slider > bh-frame, .lister_item_thumb_slider > bh-label { z-index: 3 !important; }");
			function processSteamPeek() {
				for (const card of newItems("SteamPeek games (article.lister_item_cont[data-appid])", "article.lister_item_cont[data-appid]")) {
					const id = Number(card.dataset.appid);
					const cover = card.querySelector(".lister_item_thumb_slider");
					if (!id || !cover) continue;
					card.classList.add("bh_already_processed");
					const match = {type: "app", id};
					recordItem(card.dataset.appname ?? `app ${id}`, "SteamPeek's own Steam ID (data-appid)", match);
					markOnCover(card, cover, match);
				}
			}
			watchAllForChanges("body", processSteamPeek, 1000);
		},
		"yuplay.com": function() {
			// Listings and the home page: product cards (article.catalog-item)
			// matched by name, no Steam IDs anywhere. The name is the cover
			// picture's alt ("Enshrouded", "Arizona Sunshine® (PC)"); a pre-order
			// bonus after it ("Danganronpa 2x2 + Pre-Order Bonus") is left out,
			// or the "+" would make it a pack of two games. The cover box is
			// .catalog-image-container. Checked 2026-12-31.
			document.body.classList.add("bh_basic_style");
			// YuPlay's discount badge ("Save up to 48%") sits in the picture's
			// top-right corner, over the band's right-aligned label: the label
			// goes to the band's left end instead.
			GM_addStyle(".catalog-image-container > bh-label { text-align: left; }");
			const yuplayGameName =(title) => bracketPlatformGameName(title.replace(/\s*\+\s*(digital\s+)?pre-?order\s+bonus.*$/i, "").trim());
			function processYuplay() {
				markCardsByName("YuPlay product cards (article.catalog-item)", "article.catalog-item", "YuPlay card title, looked up on Steam", (card) => {
					const title = (card.querySelector("img.catalog-item-image")?.alt || card.querySelector("a[title]")?.title || "").trim();
					return [card.querySelector(".catalog-image-container"), yuplayGameName(title), title];
				});
				// A product page ("/product/<name>/"): the name in its heading,
				// marked on its cover picture.
				if (location.pathname.startsWith("/product/")) {
					const title = document.querySelector("h1.product-name")?.textContent.trim() ?? "";
					const name = yuplayGameName(title);
					const cover = gamePageCoverByTitle(title) ?? document.querySelector("img.catalog-item-image:not(article img)")?.parentElement;
					if (name && cover) markGamePageCover(cover, name, "YuPlay page title, looked up on Steam", null, title);
				}
			}
			watchAllForChanges("body", processYuplay, 1000);
		},
	};

	//////////////////////////////////////////////////
	// Corner panel
	//
	// Shows the Steam data summary; the gear opens settings, the bug opens the
	// debug report, [−] minimizes it to a small bar (clicking the bar opens it
	// again; remembered on every site). It lives in a shadow root, so the
	// site's styles can't reach it, and it takes after Steam's colors without
	// imitating Steam.

	const panelMinimizedKey = "bh_panel_minimized";
	const issuesUrl = "https://github.com/SentaiBrad/Bundle-Helper-Reborn-3.0/issues/new";
	let thePanel = null;

	const panelIcons = {
		gear: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.4-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.7a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.4L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.4 2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.7h4l.4-2.7a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.4zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>`,
		bug: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.5 7.6 2.1l1-1L10.3 2.8a5 5 0 0 1 3.4 0L15.4 1.1l1 1L15 3.5A5 5 0 0 1 17 7H7a5 5 0 0 1 2-3.5Z"/><path d="M6 8h12v6a6 6 0 0 1-5.25 5.95V11h-1.5v8.95A6 6 0 0 1 6 14V8Z"/><path d="M1 9h4v1.5H1zM19 9h4v1.5h-4zM1 13.25h4v1.5H1zM19 13.25h4v1.5h-4zM2.5 19.5 5.6 16.4l1.1 1.06-3.1 3.1zM21.5 19.5l-3.1-3.1-1.1 1.06 3.1 3.1z"/></svg>`,
		minimize: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11h14v2H5z"/></svg>`,
		expand: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.4 15.4 12 10.8l4.6 4.6L18 14l-6-6-6 6z"/></svg>`,
	};

	// Steam's store colors (read from store.steampowered.com, 2026-10-30) and a
	// system font. Sizes are in em, so the panel size setting scales everything.
	const panelCss = `
		:host { all: initial; }
		.panel, .bar {
			box-sizing: border-box;
			font: 1em/1.5 Arial, Helvetica, sans-serif;
			color: rgb(198, 212, 223);
			background: rgb(15, 25, 36);
			border: 1px solid #2a475e;
			border-radius: 0.4em 0.4em 0 0;
			box-shadow: 0 0.3em 1em rgba(0, 0, 0, 0.5);
		}
		/* Never taller than the window: the open view scrolls inside instead. */
		.panel { width: 25em; max-height: 100vh; display: flex; flex-direction: column; }
		.panel > * { flex: none; }
		#view-settings:not([hidden]) { display: flex; flex-direction: column; flex: 0 1 auto; min-height: 0; }
		.settings-body { flex: 0 1 auto; min-height: 0; overflow-y: auto; padding: 0.2em 0.8em 0.7em; }
		.fold-head { display: flex; align-items: center; gap: 0.4em; width: 100%; }
		.fold-head::before { content: "▾"; display: inline-block; width: 0.8em; color: #8ea2b8; }
		.fold-head[aria-expanded="false"]::before { content: "▸"; }
		.fold-head:hover { color: #c6d4df; }
		/* The minimized bar reaches down to the bottom edge, with its text at the
		   top, clear of the link and loading text browsers show in the bottom
		   corner. */
		.bar { display: flex; align-items: center; gap: 0.8em; padding: 0.3em 0.8em calc(0.3em + 26px); cursor: pointer; white-space: nowrap; }
		.bar:hover { background: rgb(23, 29, 37); }
		/* The whole bar opens the panel; the button at its end shows that it does. */
		/* Hide owned, on the bar: switches the filter without opening the panel. */
		.chip { padding: 0 0.6em; border: 1px solid #4b5a6b; border-radius: 0.2em; color: rgb(198, 212, 223); }
		.chip:hover { border-color: #66c0f4; color: #fff; }
		.chip[aria-pressed="true"] { background: #22e07a; border-color: #22e07a; color: rgb(15, 25, 36); font-weight: bold; }
		.bar .icon { margin-left: auto; background: #2a475e; color: #fff; }
		.bar:hover .icon { background: #66c0f4; color: rgb(15, 25, 36); }
		[hidden] { display: none !important; }
		.head { display: flex; align-items: center; gap: 0.3em; padding: 0.4em 0.6em; background: rgb(23, 29, 37); border-bottom: 1px solid #2a475e; }
		.head b { flex: 1; color: #fff; font-weight: bold; }
		button { all: unset; box-sizing: border-box; cursor: pointer; }
		button:focus-visible { outline: 1px solid #66c0f4; }
		.icon { display: inline-flex; align-items: center; justify-content: center; width: 1.8em; height: 1.6em; border-radius: 0.25em; color: rgb(198, 212, 223); }
		.icon svg { width: 1.15em; height: 1.15em; fill: currentColor; }
		.icon:hover, .icon.on { background: #2a475e; color: #fff; }
		.body { padding: 0.5em 0.8em 0.7em; }
		.row { display: flex; justify-content: space-between; gap: 1em; }
		.owned { color: #22e07a; } .wished { color: #3db8ff; } .ignored { color: #9a9a9a; } .partial { color: #c792ff; }
		.link { color: #66c0f4; text-decoration: underline; cursor: pointer; }
		.actions { display: flex; flex-wrap: wrap; gap: 0.4em; margin-top: 0.5em; }
		.button { padding: 0.15em 0.7em; border-radius: 0.2em; background: #2a475e; color: #fff; font-size: 0.92em; }
		.button:hover { background: #66c0f4; color: rgb(15, 25, 36); }
		.group { margin: 0.7em 0 0.2em; font-size: 0.8em; font-weight: bold; letter-spacing: 0.1em; color: #8ea2b8; text-transform: uppercase; }
		.setting { display: flex; justify-content: space-between; align-items: center; gap: 1em; min-height: 1.8em; }
		.switch { position: relative; width: 2.2em; height: 1.15em; border-radius: 1em; background: #4b5a6b; flex: none; }
		.switch::after { content: ""; position: absolute; top: 0.15em; left: 0.15em; width: 0.85em; height: 0.85em; border-radius: 50%; background: #fff; }
		.switch[aria-checked="true"] { background: #22e07a; }
		.switch[aria-checked="true"]::after { left: auto; right: 0.15em; }
		.choices { display: flex; border: 1px solid #4b5a6b; border-radius: 0.2em; overflow: hidden; flex: none; }
		.choices button { padding: 0 0.5em; font-size: 0.92em; }
		.choices button[aria-pressed="true"] { background: #2a475e; color: #fff; }
		.select { flex: none; max-width: 11em; padding: 0 0.3em; font: inherit; font-size: 0.92em; color: rgb(198, 212, 223); background: rgb(23, 29, 37); border: 1px solid #4b5a6b; border-radius: 0.2em; }
		.info { display: inline-flex; align-items: center; justify-content: center; width: 1.15em; height: 1.15em; margin-left: 0.4em; border: 1px solid currentColor; border-radius: 50%; font-size: 0.75em; font-style: italic; color: #8f98a0; cursor: help; vertical-align: middle; }
		input { box-sizing: border-box; width: 100%; margin-top: 0.3em; padding: 0.15em 0.3em; font: 0.92em monospace; color: rgb(198, 212, 223); background: rgb(23, 29, 37); border: 1px solid #4b5a6b; }
		.note { color: #8ea2b8; font-size: 0.92em; }
		.tabs { display: flex; align-items: center; gap: 0.4em; padding: 0.45em 0.7em; border-bottom: 1px solid #2a475e; }
		.tabs button { padding: 0.1em 0.6em; border-radius: 0.2em; }
		.tabs button[aria-pressed="true"] { background: #2a475e; color: #fff; }
		.tabs .spacer { flex: 1; }
		.scroll { max-height: 45vh; overflow-y: auto; }
		pre { margin: 0; padding: 0.7em 0.9em; font: 0.9em/1.6 monospace; white-space: pre-wrap; overflow-wrap: anywhere; user-select: text; }
		.item { display: grid; grid-template-columns: 0.8em 1fr; column-gap: 0.6em; row-gap: 0.1em; padding: 0.45em 0.9em; border-bottom: 1px solid rgb(23, 29, 37); line-height: 1.35; }
		.item small { grid-column: 2; color: #8ea2b8; font-size: 0.85em; }
		.dot { width: 0.65em; height: 0.65em; margin-top: 0.4em; border-radius: 50%; border: 1px solid #4b5a6b; box-sizing: border-box; }
		.dot.bh_owned { background: #22e07a; border: none; } .dot.bh_wished { background: #3db8ff; border: none; }
		.dot.bh_ignored { border: 2px dashed #9a9a9a; } .dot.bh_partial { background: #c792ff; border: none; } .dot.miss { background: #e05555; border: none; }
		.foot { display: flex; justify-content: space-between; padding: 0.4em 0.8em; border-top: 1px solid #2a475e; font-size: 0.92em; }
		.copied { color: #22e07a; }
		.problem { color: #ff6b6b; font-weight: bold; }
		.warn { color: #e5b143; }
		div.warn { margin-bottom: 0.4em; }
		.row.problem > span:last-child { font-weight: normal; white-space: nowrap; }
	`;

	const panelHtml = `
		<div class="bar" id="bar" role="button" tabindex="0" title="Open Bundle Helper" hidden>
			<b>Bundle Helper</b>
			<span class="owned" id="bar-owned"></span>
			<span class="wished" id="bar-wished"></span>
			<span class="ignored" id="bar-ignored"></span>
			<span class="note" id="bar-age"></span>
			<button class="chip" id="bar-hide-owned" aria-pressed="false" title="Hide the cards of games you own (click again to show them)">Hide owned</button>
			<span class="warn" id="bar-hidden" hidden></span>
			<span class="warn" id="bar-signin" hidden>sign in to Steam</span>
			<span class="problem" id="bar-problem" hidden></span>
			<span class="icon">${panelIcons.expand}</span>
		</div>
		<div class="panel" id="panel">
			<div class="head">
				<b id="title">Bundle Helper</b>
				<button class="icon" id="open-settings" title="Settings">${panelIcons.gear}</button>
				<button class="icon" id="open-debug" title="Debug report">${panelIcons.bug}</button>
				<button class="icon" id="minimize" title="Minimize">${panelIcons.minimize}</button>
			</div>
			<div class="body" id="view-main">
				<div class="row problem" id="problem" hidden><span id="problem-text">Something went wrong</span><span><span class="link" id="problem-details" role="button" tabindex="0">details</span> · <span class="link" id="problem-report" role="button" tabindex="0">report</span></span></div>
				<div class="note" id="site-off" hidden>Marking is off on this site, since it has its own owned and wishlist marking. To turn it on: <span class="link" id="site-off-settings" role="button" tabindex="0">Settings</span>, "<span id="site-off-label"></span>".</div>
				<div class="warn" id="signin" hidden>Steam answered with no games: you're probably signed out. Sign in at <a class="link" href="https://store.steampowered.com/login/" target="_blank" rel="noopener">store.steampowered.com</a>, then click refresh. Your saved data is kept.</div>
				<div class="row"><span>Steam data</span><span><span id="age"></span> · <span class="link" id="refresh" role="button" tabindex="0">refresh</span></span></div>
				<div class="row"><span class="owned">Owned</span><span id="owned"></span></div>
				<div class="row"><span class="wished">Wishlist</span><span id="wishlist"></span></div>
				<div class="row"><span class="ignored">Ignored</span><span id="ignored"></span></div>
				<div class="row"><span>This page</span><span id="page"></span></div>
				<div id="front-settings"></div>
				<div class="row" id="hidden-row" hidden><span>Filter</span><span id="hidden-count"></span></div>
				<div class="actions"><button class="button" id="retry" title="Forget titles that weren't found and look them up again">Retry misses</button></div>
			</div>
			<div id="view-settings" hidden></div>
			<div id="view-debug" hidden>
				<div class="tabs">
					<button data-tab="overview" aria-pressed="true">Overview</button>
					<button data-tab="items" aria-pressed="false">Items</button>
					<button data-tab="log" aria-pressed="false">Log</button>
					<span class="spacer"></span>
					<button class="button" id="copy" title="Copy the full report (all tabs)">Copy all</button>
				</div>
				<div class="scroll" id="debug-body"></div>
				<div class="foot"><span id="copy-note"></span><a class="link" id="report" target="_blank" rel="noopener">Report a problem</a></div>
			</div>
		</div>
	`;

	function createPanel() {
		const host = document.createElement("bundle-helper");
		const shadow = host.attachShadow({mode: "open"});
		shadow.innerHTML = `<style>${panelCss}</style>${panelHtml}`;
		const $ = (selector) => shadow.querySelector(selector);
		let view = "main";
		let debugTab = "overview";

		function showView(name) {
			view = view === name ? "main" : name;
			$("#view-main").hidden = view !== "main";
			$("#view-settings").hidden = view !== "settings";
			$("#view-debug").hidden = view !== "debug";
			$("#open-settings").classList.toggle("on", view === "settings");
			$("#open-debug").classList.toggle("on", view === "debug");
			$("#title").textContent = {main: "Bundle Helper", settings: "Settings", debug: "Debug"}[view];
			panel.update();
			if (view === "settings") settingsView.fit();
		}

		function setMinimized(minimized) {
			GM_setValue(panelMinimizedKey, minimized);
			$("#bar").hidden = !minimized;
			$("#panel").hidden = minimized;
			if (!minimized) panel.update();
		}

		// Every panel action is logged, and an error in one can't break the panel.
		const onClick = (selector, action) => $(selector).addEventListener("click", guard(`panel action ${selector}`, (ev) => {
			ev.preventDefault();
			debugLog.add("panel", `clicked ${selector}`);
			return action(ev);
		}));
		onClick("#open-settings", () => showView("settings"));
		onClick("#open-debug", () => showView("debug"));
		onClick("#minimize", () => setMinimized(true));
		onClick("#bar", () => setMinimized(false));
		// Hide owned on the bar: on and off, without opening the panel.
		$("#bar-hide-owned").addEventListener("click", guard("panel action #bar-hide-owned", (ev) => {
			ev.preventDefault();
			ev.stopPropagation();
			const value = getSetting("filter") === "hide_owned" ? "all" : "hide_owned";
			debugLog.add("panel", `clicked Hide owned on the bar: ${value}`);
			setSetting("filter", value);
		}));
		// Enter on it switches it, without also opening the panel.
		$("#bar-hide-owned").addEventListener("keydown", (ev) => ev.stopPropagation());
		$("#bar").addEventListener("keydown", guard("panel action #bar", (ev) => { if (ev.key === "Enter") setMinimized(false); }));
		onClick("#refresh", () => refreshSteamData().catch(steamRefreshFailed).finally(() => panel.update()));
		onClick("#retry", () => {
			const removed = clearSavedMisses();
			debugLog.add("lookup", `cleared ${removed} saved misses, reloading page`);
			location.reload();
		});
		for (const tab of shadow.querySelectorAll("[data-tab]")) {
			tab.addEventListener("click", guard("panel tab", () => {
				debugTab = tab.dataset.tab;
				for (const other of shadow.querySelectorAll("[data-tab]")) other.setAttribute("aria-pressed", String(other === tab));
				panel.update();
			}));
		}
		onClick("#copy", () => copyReport(buildDebugReport("all"), $("#debug-body"), $("#copy-note")));
		onClick("#problem-details", () => showView("debug"));
		const settingsView = buildSettingsView($("#view-settings"), $("#front-settings"));
		onClick("#site-off-settings", () => {
			showView("settings");
			settingsView.show("Sites with their own library marking");
		});
		onClick("#problem-report", () => reportProblem(null));
		onClick("#report", () => reportProblem($("#copy-note")));

		const panel = {
			host,
			applyLayout() {
				host.style.fontSize = `${12 * panelScale()}px`;
				const right = getSetting("panel_corner") === "right";
				host.style.left = right ? "auto" : "0";
				host.style.right = right ? "0" : "auto";
				settingsView.fit();
			},
			update() {
				try {
					this.render();
				} catch (error) {
					recordError("panel update", error);
				}
			},
			render() {
				const sets = getSteamSets();
				$("#bar-owned").textContent = `${sets.ownedApps.size.toLocaleString()} owned`;
				$("#bar-wished").textContent = `${sets.wishlist.size.toLocaleString()} wishlist`;
				$("#bar-ignored").textContent = `${sets.ignoredApps.size.toLocaleString()} ignored`;
				const age = steamDataAge();
				$("#bar-age").textContent = age ? `fetched ${age === "just now" ? "just now" : `${age} ago`}` : "never fetched";
				$("#bar-signin").hidden = !steamLooksSignedOut;
				$("#signin").hidden = !steamLooksSignedOut;
				const filterMode = getSetting("filter");
				$("#bar-hide-owned").setAttribute("aria-pressed", String(filterMode === "hide_owned"));
				const showHidden = filterOn() && getSetting("filter_count");
				const hiddenWhat = [filterMode === "wishlist" ? "wishlist only" : [filterMode === "hide_owned" && "owned", getSetting("filter_ignored") && "ignored"].filter(Boolean).join(", "), regionFilterHere() && "out of region"].filter(Boolean).join(", ");
				const hiddenText = `${document.querySelectorAll(".bh_filtered").length} hidden (${hiddenWhat})` +
					(!pageFill.added ? "" : pageFillSites[siteHostname()]?.loadMore ? ` · ${pageFill.cards} more loaded (Load More × ${pageFill.added})` : ` · ${pageFill.cards} added from the next ${pageFill.added === 1 ? "page" : `${pageFill.added} pages`}`);
				$("#bar-hidden").hidden = !showHidden;
				$("#bar-hidden").textContent = hiddenText;
				$("#hidden-row").hidden = !showHidden;
				$("#hidden-count").textContent = hiddenText;
				const siteSwitch = settingDefinitions.find((d) => d.site && d.site === siteHostname());
				$("#site-off").hidden = !siteSwitch || getSetting(siteSwitch.id);
				$("#site-off-label").textContent = siteSwitch?.label ?? "";
				$("#bar-problem").hidden = !errorRecords.length;
				$("#bar-problem").textContent = plural(errorRecords.length, "error");
				$("#problem").hidden = !errorRecords.length;
				$("#problem-text").textContent = `Something went wrong (${errorRecords.length})`;
				if ($("#panel").hidden) return;
				if (view === "main") {
					updateMainView($, sets);
					updateSettingControls($("#front-settings"));
				}
				if (view === "settings") updateSettingsView($("#view-settings"));
				if (view === "debug") updateDebugView($("#debug-body"), debugTab);
				$("#report").href = `${issuesUrl}?title=${encodeURIComponent(`Problem on ${location.hostname} (version ${GM_info?.script?.version ?? "unknown"})`)}`;
			},
		};
		panel.applyLayout();
		setMinimized(GM_getValue(panelMinimizedKey, false) === true);
		return panel;
	}

	// "1 app", "2 apps"
	function plural(n, word) {
		return `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;
	}

	function updateMainView($, sets) {
		const age = steamDataAge();
		$("#age").textContent = !age ? "never fetched" : age === "just now" ? "fetched just now" : `${age} ago`;
		$("#owned").textContent = `${plural(sets.ownedApps.size, "app")} · ${plural(sets.ownedPackages.size, "package")}`;
		$("#wishlist").textContent = plural(sets.wishlist.size, "app");
		$("#ignored").textContent = plural(sets.ignoredApps.size, "app");
		const count = (css) => document.querySelectorAll(`.${css}`).length;
		const page = $("#page");
		page.textContent = "";
		const parts = [["owned", count("bh_owned"), "owned"], ["wished", count("bh_wished"), "wishlist"], ["partial", count("bh_partial"), "partly owned"]];
		for (const [css, n, word] of parts) {
			if (page.childNodes.length) page.append(" · ");
			const part = document.createElement("span");
			part.className = css;
			part.textContent = `${n} ${word}`;
			page.append(part);
		}
	}

	// Settings tabs, each a list of groups (settingDefinitions' `group`, plus
	// "Saved data"). Every group is a section that folds; folded sections are
	// remembered.
	const settingsTabs = [
		["Display", ["Panel", "Marking", "Filter", "Links"]],
		["Stores", ["Region and currency", "Sites with their own library marking", "Steam key redeemer"]],
		["Steam", ["Steam", "Steam Web API (optional)", "Saved data"]],
	];
	const settingsFoldsKey = "bh_settings_folds";

	// Builds the settings view from settingDefinitions: a tab bar, then one
	// page per tab with its groups as folding sections, plus the API key field
	// and the data buttons. Returns show(group): opens the tab holding that
	// group and unfolds it.
	// `front` is the main view's box for the settings marked `front`.
	function buildSettingsView(container, front) {
		const tabBar = document.createElement("div");
		tabBar.className = "tabs";
		const body = document.createElement("div");
		body.className = "settings-body";
		container.append(tabBar, body);
		const pages = {};
		const sections = {};
		const folds = {...GM_getValue(settingsFoldsKey, {})};
		function selectTab(name) {
			for (const [tab, page] of Object.entries(pages)) page.hidden = tab !== name;
			for (const button of tabBar.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button.dataset.settingsTab === name));
			body.scrollTop = 0;
		}
		function setFolded(group, folded) {
			const {head, content} = sections[group];
			head.setAttribute("aria-expanded", String(!folded));
			content.hidden = folded;
			folds[group] = folded;
			GM_setValue(settingsFoldsKey, folds);
		}
		for (const [tab, groups] of settingsTabs) {
			const button = document.createElement("button");
			button.textContent = tab;
			button.dataset.settingsTab = tab;
			button.addEventListener("click", guard("settings tab", () => selectTab(tab)));
			tabBar.append(button);
			const page = document.createElement("div");
			pages[tab] = page;
			body.append(page);
			for (const group of groups) {
				const head = document.createElement("button");
				head.className = "group fold-head";
				head.textContent = group;
				const content = document.createElement("div");
				head.addEventListener("click", guard("settings section", () => setFolded(group, !content.hidden)));
				page.append(head, content);
				sections[group] = {tab, head, content};
				setFolded(group, folds[group] === true);
			}
		}
		selectTab(settingsTabs[0][0]);
		const sectionFor = (group) => sections[group]?.content ?? pages[settingsTabs[0][0]];

		for (const definition of settingDefinitions) {
			if (definition.regionSites && !regionTagSites.includes(siteHostname())) continue;
			const row = document.createElement("div");
			row.className = "setting";
			const label = document.createElement("span");
			label.textContent = definition.label;
			if (definition.info) {
				const info = document.createElement("span");
				info.className = "info";
				info.textContent = "i";
				info.title = definition.info;
				info.setAttribute("aria-label", definition.info);
				label.append(info);
			}
			row.append(label);
			if (definition.type === "switch") {
				const control = document.createElement("button");
				control.className = "switch";
				control.setAttribute("role", "switch");
				control.dataset.setting = definition.id;
				control.title = definition.label;
				control.addEventListener("click", guard(`panel setting ${definition.id}`, () => setSetting(definition.id, !getSetting(definition.id))));
				row.append(control);
			} else if (definition.type === "select") {
				// A long list (the states): a drop-down instead of a row of buttons.
				const control = document.createElement("select");
				control.className = "select";
				control.dataset.setting = definition.id;
				control.title = definition.label;
				for (const [value, text] of definition.choices) {
					const option = document.createElement("option");
					option.value = value;
					option.textContent = text;
					control.append(option);
				}
				control.addEventListener("change", guard(`panel setting ${definition.id}`, () => setSetting(definition.id, control.value)));
				row.append(control);
			} else {
				const choices = document.createElement("span");
				choices.className = "choices";
				for (const [value, text] of definition.choices) {
					const choice = document.createElement("button");
					choice.textContent = text;
					choice.dataset.setting = definition.id;
					choice.dataset.value = value;
					choice.addEventListener("click", guard(`panel setting ${definition.id}`, () => setSetting(definition.id, value)));
					choices.append(choice);
				}
				row.append(choices);
			}
			(definition.front ? front : sectionFor(definition.group)).append(row);
		}

		// The key itself is never shown again after saving, only its last 4 characters.
		const keyInput = document.createElement("input");
		keyInput.type = "password";
		keyInput.autocomplete = "off";
		keyInput.spellcheck = false;
		keyInput.placeholder = "32-character key";
		const keyStatus = document.createElement("div");
		keyStatus.className = "note";
		keyStatus.id = "api-key-status";
		const keyActions = document.createElement("div");
		keyActions.className = "actions";
		const addButton = (parent, text, title, action) => {
			const button = document.createElement("button");
			button.className = "button";
			button.textContent = text;
			button.title = title;
			button.addEventListener("click", guard(`panel action ${text}`, () => {
				debugLog.add("panel", `clicked ${text}`);
				return action();
			}));
			parent.append(button);
			return button;
		};
		addButton(keyActions, "Save key", "Save the key in your userscript manager", () => {
			const key = keyInput.value.trim();
			if (!steamApi.isValidFormat(key)) {
				keyStatus.textContent = "Not saved: a key is 32 letters and digits (0-9, A-F).";
				return;
			}
			steamApi.setKey(key);
			keyInput.value = "";
			debugLog.add("settings", "Steam Web API key saved");
			thePanel?.update();
		});
		addButton(keyActions, "Clear key", "Remove the saved key", () => {
			steamApi.clearKey();
			debugLog.add("settings", "Steam Web API key cleared");
			thePanel?.update();
		});
		sectionFor("Steam Web API (optional)").append(keyInput, keyStatus, keyActions);

		const dataActions = document.createElement("div");
		dataActions.className = "actions";
		addButton(dataActions, "Refresh Steam data", "Fetch your owned, wishlisted and ignored lists again", () => {
			refreshSteamData().catch(steamRefreshFailed).finally(() => thePanel?.update());
		});
		addButton(dataActions, "Retry misses", "Forget titles that weren't found and look them up again", () => {
			clearSavedMisses();
			location.reload();
		});
		// Saved lookups are shared by every tab, so clearing takes a second click.
		let clearTimer = 0;
		const clearButton = addButton(dataActions, "Clear saved lookups", "Forget every saved title, product and bundle lookup, in every tab", () => {
			if (!clearTimer) {
				clearButton.textContent = "Click again to clear (all tabs)";
				clearTimer = setTimeout(() => {
					clearTimer = 0;
					clearButton.textContent = "Clear saved lookups";
				}, 4000);
				return;
			}
			clearTimeout(clearTimer);
			clearSavedLookups();
			location.reload();
		});
		addButton(dataActions, "Export Steam data", "Save your owned, wishlisted and ignored lists and the saved lookups as a file (never the API key)", () => {
			exportSteamData();
		});
		const note = document.createElement("div");
		note.className = "note";
		note.textContent = "Nothing uses the API key yet. Switching it clears saved lookups and fetches your Steam data again.";
		sectionFor("Steam Web API (optional)").append(note);
		sectionFor("Saved data").append(dataActions);
		return {
			show(group) {
				if (!sections[group]) return;
				selectTab(sections[group].tab);
				setFolded(group, false);
			},
			// One height for every tab, whatever is folded: the tallest tab with
			// every section open (the panel still caps it at the window). The
			// panel sits on the bottom edge, so a changing height would move the
			// tabs and headings on every tab switch or fold.
			fit() {
				if (container.hidden) return;
				body.style.height = "";
				const shown = [...Object.values(pages), ...Object.values(sections).map((section) => section.content)].map((el) => [el, el.hidden]);
				for (const [el] of shown) el.hidden = false;
				const pad = body.offsetHeight - body.clientHeight + parseFloat(getComputedStyle(body).paddingTop) + parseFloat(getComputedStyle(body).paddingBottom);
				const tallest = Math.max(...Object.values(pages).map((page) => page.offsetHeight));
				for (const [el, hidden] of shown) el.hidden = hidden;
				body.style.height = `${Math.ceil(tallest + pad)}px`;
			},
		};
	}

	// Shows the settings' current values on the controls inside `container`.
	function updateSettingControls(container) {
		for (const control of container.querySelectorAll("[data-setting]")) {
			const value = getSetting(control.dataset.setting);
			if (control.classList.contains("switch")) control.setAttribute("aria-checked", String(value));
			else if (control.tagName === "SELECT") control.value = value;
			else control.setAttribute("aria-pressed", String(control.dataset.value === value));
		}
	}

	function updateSettingsView(container) {
		updateSettingControls(container);
		const key = steamApi.getKey();
		container.querySelector("#api-key-status").textContent = key ? `Key saved (ends in ${key.slice(-4)}).` : "No key saved.";
	}

	function updateDebugView(container, tab) {
		container.textContent = "";
		if (tab !== "items") {
			const pre = document.createElement("pre");
			pre.textContent = buildDebugReport(tab);
			container.append(pre);
			return;
		}
		if (!pageItems.length) {
			const pre = document.createElement("pre");
			pre.textContent = "No items seen on this page yet.";
			container.append(pre);
			return;
		}
		for (const item of pageItems) {
			const state = itemState(item.match);
			const row = document.createElement("div");
			row.className = "item";
			const dot = document.createElement("span");
			dot.className = `dot ${state.css}`;
			const name = document.createElement("span");
			name.textContent = `${item.name}: ${state.text}`;
			const source = document.createElement("small");
			source.textContent = item.source;
			row.append(dot, name, source);
			container.append(row);
		}
		const pre = document.createElement("pre");
		pre.textContent = `\n${filterReportTitle}\n${filterReportLines().join("\n")}`;
		container.append(pre);
	}

	const filterReportTitle = "Filter (item = what the filter did, why, the element hidden or faded)";

	function filterReportLines() {
		const lines = [];
		for (const [element, entry] of filterActions) {
			if (element.isConnected) lines.push(`${filterItemName(element)} = ${[entry.action, entry.why, entry.box].filter(Boolean).join(", ")}`);
		}
		return lines.length ? lines : ["(nothing checked yet)"];
	}

	// A short message next to the debug view's buttons, gone after a moment.
	// note can be null (Report a problem from the main view or the fallback
	// notice).
	function showNote(note, message) {
		if (!note) return;
		note.textContent = message;
		note.className = "copied";
		clearTimeout(note.bh_timer);
		note.bh_timer = setTimeout(() => { note.textContent = ""; }, 2500);
	}

	// Copies the report; when the clipboard is blocked, shows it selected so
	// Ctrl+C works.
	function copyReport(text, body, note) {
		const done = (message) => showNote(note, message);
		const fallback = () => {
			body.textContent = "";
			const pre = document.createElement("pre");
			pre.textContent = text;
			body.append(pre);
			const range = document.createRange();
			range.selectNodeContents(pre);
			const selection = window.getSelection();
			selection.removeAllRanges();
			selection.addRange(range);
			done("Selected, press Ctrl+C");
		};
		if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => done("Copied"), fallback);
		else fallback();
	}

	// Updates the panel at most once a second while things are being marked.
	const schedulePanelUpdate = throttle(() => thePanel?.update(), 1000);

	// The longest new-issue address to open; GitHub turns away much longer ones.
	const maxIssueUrlLength = 8000;

	// The new-issue address for Report a problem: a title, two questions and
	// the debug report in a code block. When the full report makes the address
	// too long, the overview goes in instead, with a note to paste the full
	// report, which is on the clipboard; failing that, only the note.
	function problemReportUrl(report, overview) {
		const version = GM_info?.script?.version ?? "unknown";
		const title = `Problem on ${location.hostname} (version ${version})`;
		const questions = "**What happened?**\n\n\n**What did you expect to happen?**\n\n\n";
		const codeBlock = (text) => "```\n" + text + "\n```\n";
		const pasteNote = "The full report (with the items and the log) was copied to your clipboard: please paste it below. If it wasn't, open the debug view in the Bundle Helper panel and click Copy all.";
		const bodies = [
			`${questions}**Debug report**\n\n${codeBlock(report)}`,
			`${questions}**Debug report** (overview)\n\n${codeBlock(overview)}\n${pasteNote}\n\n`,
			`${questions}**Debug report**\n\n${pasteNote}\n\n`,
		];
		const address = (body) => `${issuesUrl}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
		return bodies.map(address).find((url) => url.length <= maxIssueUrlLength) ?? address(bodies[bodies.length - 1]);
	}

	// Report a problem: copies the full debug report to the clipboard, then
	// opens GitHub's new-issue page in a new tab with the report filled in.
	// Nothing is sent by the script itself; the report reaches GitHub through
	// the page the person opened, and is posted only if they submit it.
	function reportProblem(note) {
		debugLog.add("panel", "Report a problem");
		const report = buildDebugReport("all");
		if (navigator.clipboard?.writeText) {
			navigator.clipboard.writeText(report).then(() => showNote(note, "Report copied"), () => showNote(note, "Couldn't copy: use Copy all"));
		}
		GM_openInTab(problemReportUrl(report, buildDebugReport("overview")), {active: true});
	}

	// Shown only when the panel couldn't be built: a plain line in the corner
	// with the same way to report the problem.
	function showFallbackNotice() {
		const notice = document.createElement("bundle-helper-notice");
		notice.style.cssText = "all: initial; position: fixed; left: 0; bottom: 0; z-index: 2147483647; padding: 0.4em 0.8em; font: 13px/1.5 Arial, Helvetica, sans-serif; color: #ff6b6b; background: rgb(15, 25, 36); border: 1px solid #2a475e;";
		notice.textContent = "Bundle Helper: something went wrong. ";
		const link = document.createElement("a");
		link.href = issuesUrl;
		link.textContent = "Report a problem";
		link.style.cssText = "all: initial; color: #66c0f4; text-decoration: underline; cursor: pointer; font: inherit;";
		link.addEventListener("click", guard("problem notice", (ev) => {
			ev.preventDefault();
			reportProblem(null);
		}));
		notice.append(link);
		document.body.append(notice);
	}

	// Plain-text report: [Section] headers and "Setting = value" lines.
	// tab: "overview", "items", "log" or "all" (everything, used by Copy all).
	// Never includes anything that identifies the user: the page address has
	// no query or #hash, errors are cleaned by recordError(), and the API key
	// only shows its last 4 characters.
	function buildDebugReport(tab = "all") {
		const lines = [];
		const section = (name) => {
			if (lines.length) lines.push("");
			lines.push(`[${name}]`);
		};
		const value = (name, val) => lines.push(`${name} = ${val}`);
		const count = (selector) => document.querySelectorAll(selector).length;
		const want = (name) => tab === "all" || tab === name;
		const info = (typeof GM_info !== "undefined") ? GM_info : null;

		if (tab === "all") {
			lines.push("Bundle Helper Reborn debug report");
			value("Generated", new Date().toISOString());
		}

		if (want("overview")) {
			section("Script");
			value("Version", info?.script?.version ?? "unknown");
			value("Manager", info ? `${info.scriptHandler ?? "unknown"} ${info.version ?? ""}`.trim() : "unknown");
			value("Update URL", cleanText(info?.script?.updateURL || info?.script?.downloadURL || info?.scriptUpdateURL || "unknown"));
			value("Injection mode", info?.sandboxMode ?? info?.injectInto ?? "unknown");
			value("Browser", navigator.userAgent);
			value("Script started", `${debugState.started_ms} ms after the page started loading`);
			value("First item marked", debugState.first_mark_ms === null ? "not yet" : `${debugState.first_mark_ms} ms after the page started loading`);

			section("Page");
			value("Page", location.origin + location.pathname);
			value("Page at script start", location.href === debugState.url_at_start ? "same" : `${debugState.url_at_start.split(/[?#]/)[0]} (the site changed pages without reloading)`);
			value("Site handler", debugState.site_handler || "none (this host has no handler)");
			value("Window", `${window.innerWidth} x ${window.innerHeight}, ${document.visibilityState} (${debugState.visibility_at_start} when the script started)`);
			value("Page language", document.documentElement.lang || "not set");

			section("Settings");
			// The state is where the user lives: reports only say whether one is set.
			for (const definition of settingDefinitions) {
				const setting = getSetting(definition.id);
				value(definition.label, definition.id === "region_state" && setting !== "auto" ? "set (not shown)" : setting);
			}
			value("Panel scale", panelScale());

			section("Steam data");
			const sets = getSteamSets();
			const fetched = GM_getValue(steamDataTimeKey, 0);
			value("Last fetched", fetched ? `${new Date(fetched * 1000).toISOString()} (${steamDataAge()} ago)` : "never");
			value("Fetch on this page", debugState.steam_fetch);
			value("Owned apps", sets.ownedApps.size);
			value("Owned packages", sets.ownedPackages.size);
			value("Wishlisted apps", sets.wishlist.size);
			value("Ignored apps", sets.ignoredApps.size);
			value("Ignored packages", sets.ignoredPackages.size);
			if (!sets.ownedApps.size) value("Warning", "no owned apps saved; sign in at store.steampowered.com, then click refresh");

			section("Saved lookups");
			const saved = Object.entries(readSavedLookups());
			const kind = (key) => {
				if (key.startsWith("fanatical-contents:") || key.startsWith("fanatical-product:")) return "Fanatical products";
				if (key.startsWith("package-check:") || key.startsWith("dlc-base:")) return "Steam ID checks";
				return "Titles";
			};
			for (const name of ["Titles", "Fanatical products", "Steam ID checks"]) {
				const entries = saved.filter(([key]) => kind(key) === name);
				value(name, `${entries.filter(([, e]) => e.match).length} found, ${entries.filter(([, e]) => !e.match).length} not found`);
			}
			value("Saved format version", savedLookupsVersion);

			section("Requests on this page");
			value("Steam search", requestCounts.steam_search);
			value("Steam app details", requestCounts.steam_app_details);
			value("Steam package details", requestCounts.steam_package_details);
			value("Fanatical data", requestCounts.fanatical);
			value("Answered from saved lookups", requestCounts.saved);
			value("Steam requests at once", `${requestCounts.most_at_once} at most (setting ${getSetting("steam_requests")})`);
			value("Steam said too many requests", requestCounts.too_many ? `${requestCounts.too_many === 1 ? "once" : `${requestCounts.too_many} times`}; lookups paused for 1 minute` : "never");
			value("Failed lookups tried again", requestCounts.retried);

			section("This page");
			value("Items seen", pageItems.length);
			value("Marked owned", count(".bh_owned"));
			value("Marked wishlisted", count(".bh_wished"));
			value("Marked ignored", count(".bh_ignored"));
			value("Marked partly owned packs", count(".bh_partial"));
			value("Marked packs", count(".bh_pack"));
			value("Steam buttons", count(".bh_steamlink"));
			const filterTally = {};
			for (const [element, entry] of filterActions) if (element.isConnected) filterTally[entry.action] = (filterTally[entry.action] ?? 0) + 1;
			value("Filter setting", `${getSetting("filter")}${getSetting("filter_ignored") ? ", also hide ignored" : ""}`);
			value("Filter results", Object.entries(filterTally).map(([action, n]) => `${action} ${n}`).join("; ") || "nothing checked yet");
			value("Processed elements", count(".bh_already_processed"));
			value("Page watchers", pageWatchers);
			value("Panel put back after the site removed it", debugState.panel_put_back);
			value("Page scans", `${scanStats.count}, slowest ${scanStats.slowest_ms} ms, average ${scanStats.count ? Math.round(scanStats.total_ms / scanStats.count) : 0} ms`);
			const duplicates = [...document.querySelectorAll(".bh_already_processed")].filter((el) => el.querySelectorAll(".bh_steamlink").length > 1).length;
			value("Items with more than one Steam button", duplicates);
			for (const [rule, found] of ruleCounts) value(`Found by ${rule}`, found);
			if (debugState.site_handler === "fanatical.com") {
				value("Fanatical fetch hook", debugState.fetch_hook);
				value("Fanatical covers with Steam data", `${fanaticalCoverMap.size}${fanaticalCoverMap.size || fanaticalListedProducts.size ? "" : " (0 after the page loaded means the hook isn't seeing Fanatical's data)"}`);
				value("Fanatical listed products (no Steam data, matched by name)", fanaticalListedProducts.size);
				value("Fanatical data fallback", debugState.fanatical_data_fallback);
			}
			value("Errors this page", debugLog.count("error"));

			section("Baseline (features every site should have)");
			const host = debugState.site_handler;
			if (!host) {
				lines.push("(no site handler on this page)");
			} else {
				if (!siteBaselines[host]) value("Declared", "NOT DECLARED for this site: every feature unknown");
				const status = siteBaseline(host);
				const words = {yes: "yes", no: "MISSING (the site needs it, no rule yet)", "n/a": "n/a (not needed on this site)", "?": "not known yet"};
				const onPage = {
					lists: `${count(".bh_already_processed:not(.bh_game_page)")} items marked on this page`,
					gamePage: `${count(".bh_game_page")} game page covers marked on this page`,
					pageFill: pageFill.added ? `${pageFill.cards} cards added on this page` : "",
				};
				for (const [feature, label] of baselineFeatures) {
					value(label, [words[status[feature]] ?? status[feature], status[feature] === "yes" ? onPage[feature] : ""].filter(Boolean).join("; "));
				}
				value("Filter", "yes (core, every site)");
			}

			section("Errors");
			errorRecords.forEach((record, i) => {
				const times = record.count > 1 ? `, ${record.count} times` : "";
				value(`Error ${i + 1}`, `${record.task}${times}, first at ${record.time.toLocaleTimeString()}`);
				value(`Error ${i + 1} message`, record.text);
				value(`Error ${i + 1} stack`, record.frames.join(", ") || "not readable in this browser");
			});
			if (!errorRecords.length) lines.push("(none)");
			if (!ownScriptLocation) value("Stack traces", "this browser gives no readable stack, so frames can't be told apart");

			section("Steam API");
			const key = steamApi.getKey();
			value("Key", key ? `set (ends in ${key.slice(-4)})` : "not set");
			value("Key format", key ? (steamApi.isValidFormat(key) ? "valid (32 hex characters)" : "INVALID") : "n/a");
			value("Used by", "nothing yet");
			value("Requests this page", steamApi.stats.requests);
			value("Failed requests", steamApi.stats.failures);
			value("Last error", steamApi.stats.last_error || "none");
		}

		if (want("items")) {
			section("Items (name = result, source)");
			for (const item of pageItems) value(item.name, `${itemState(item.match).text}, from ${item.source}`);
			if (!pageItems.length) lines.push("(none yet)");

			section(filterReportTitle);
			lines.push(...filterReportLines());
		}

		if (want("log")) {
			section("Log (newest last)");
			for (const entry of debugLog.entries) {
				lines.push(`${entry.time.toLocaleTimeString()} ${entry.category}: ${entry.message}`);
			}
			if (!debugLog.entries.length) lines.push("(empty)");
		}
		return lines.join("\n");
	}

	function showPanel() {
		document.body.appendChild(thePanel.host);
		// Other add-ons put their own bars along the bottom of the page. The
		// browser's top layer keeps the panel above them; browsers without
		// popovers fall back to the highest z-index.
		if (typeof thePanel.host.showPopover === "function") {
			thePanel.host.popover = "manual";
			thePanel.host.showPopover();
		}
	}

	function addBundleHelperUI() {
		thePanel = createPanel();
		showPanel();
		// A site that draws its whole page again after loading (Humble does)
		// removes the panel along with everything else it didn't make, so the
		// panel is put back. Only the children of <html> and <body> are
		// watched, which is where the panel, or a new <body>, goes missing.
		const watcher = new MutationObserver(guard("panel put back", () => {
			if (thePanel.host.isConnected || !document.body) return;
			debugState.panel_put_back++;
			showPanel();
			watcher.observe(document.body, {childList: true});
		}));
		watcher.observe(document.documentElement, {childList: true});
		watcher.observe(document.body, {childList: true});
		return thePanel;
	}

	//////////////////////////////////////////////////
	// Start-up

	// The site's name as siteMapping has it: the hostname without "www.".
	function siteHostname() {
		return document.location.hostname.replace(/^www\./, "");
	}

	// A subdomain with no handler of its own uses its parent's: an itch.io
	// creator page ("name.itch.io") is itch.io's. Only hosts the @match lines
	// allow get this far.
	function processSite() {
		let hostname = siteHostname();
		if (!siteMapping[hostname]) {
			const parent = hostname.slice(hostname.indexOf(".") + 1);
			if (siteMapping[parent]) hostname = parent;
		}
		const handler = siteMapping[hostname];
		debugState.site_handler = handler ? hostname : "";
		if (!handler) return;
		debugLog.add("site", `running the ${hostname} handler`);
		try {
			handler();
		} catch (error) {
			recordError(`${hostname} handler`, error);
		}
		// Sites without a key rule of their own (Fanatical's and Humble's
		// set redeemerRescan): revealed Steam keys anywhere on the page.
		if (!redeemerRescan) {
			redeemerRescan = processShopKeys;
			watchAllForChanges("body", processShopKeys, 2000);
		}
	}

	function addMarkingStyles() {
		GM_addStyle(`
			/* The corner panel; its corner and size come from the settings. It's
			   shown as a popover when the browser supports it, which puts it above
			   everything else; these rules undo the browser's popover look. */
			bundle-helper {
				position: fixed;
				inset: auto;
				bottom: 0;
				z-index: 2147483647;
				margin: 0;
				padding: 0;
				border: 0;
				background: transparent;
				overflow: visible;
			}
			.bh_no_card_labels bh-label {
				display: none !important;
			}
			/* Cards hidden by the filter (filterCard). */
			.bh_filtered {
				display: none !important;
			}

			/* Marking: a colored outline on the item (cards get a frame and label
			   band instead, below). The item's own colors are untouched and nothing
			   is faded; outlines never change size or position. Every look setting
			   is a CSS variable. */
			body {
				--bh-color-owned: #22e07a;
				--bh-color-wished: #3db8ff;
				--bh-color-ignored: #9a9a9a;
				--bh-color-partial: #c792ff;
				--bh-outline-width: 4px;
				--bh-label-text-color: #0b0b0b;
				--bh-steamlink-size: 24px;
			}
			.bh_owned   { --bh-color: var(--bh-color-owned);     --bh-outline-style: solid;  --bh-label: "OWNED"; }
			.bh_wished  { --bh-color: var(--bh-color-wished);   --bh-outline-style: solid;  --bh-label: "WISHLIST"; }
			.bh_ignored { --bh-color: var(--bh-color-ignored); --bh-outline-style: dashed; --bh-label: "IGNORED"; }
			.bh_partial { --bh-color: var(--bh-color-partial); --bh-outline-style: solid;  --bh-label: "PARTIAL"; }
			/* A pack with wishlisted games but none owned. */
			.bh_pack.bh_wished { --bh-outline-style: dashed; }
			/* A bundle on a list of bundles with none of its games owned: the
			   count on a grey band, no frame. */
			.bh_none { --bh-color: #3a424d; --bh-label-text-color: #e8edf2; }
			.bh_none bh-label { display: block; }
			.bh_basic_style .bh_owned,
			.bh_basic_style .bh_wished,
			.bh_basic_style .bh_ignored,
			.bh_basic_style .bh_partial {
				outline: var(--bh-outline-width) var(--bh-outline-style) var(--bh-color) !important;
				outline-offset: calc(-1 * var(--bh-outline-width));
			}
			/* Cards (tiles with an image) get a frame and a label band made of the
			   script's own elements (bh-frame, bh-label), added by makeCard(). Sites
			   don't style tags they don't know, so their hover effects can't distort
			   the marking. Layer 6 keeps both above a card's image and hover
			   overlays (Fanatical's is 5) while badges above that stay on top (a site
			   can change it with --bh-layer); isolation keeps every layer inside the
			   card, so floating bars and menus stay above the marking. */
			.bh_card {
				isolation: isolate;
			}
			.bh_basic_style .bh_card.bh_owned,  .bh_basic_style .bh_owned .bh_card,
			.bh_basic_style .bh_card.bh_wished, .bh_basic_style .bh_wished .bh_card,
			.bh_basic_style .bh_card.bh_ignored, .bh_basic_style .bh_ignored .bh_card,
			.bh_basic_style .bh_card.bh_partial, .bh_basic_style .bh_partial .bh_card {
				outline: none !important;
			}
			bh-frame, bh-label {
				all: initial;
				display: none;
			}
			.bh_owned bh-frame, .bh_wished bh-frame, .bh_ignored bh-frame, .bh_partial bh-frame,
			.bh_owned bh-label, .bh_wished bh-label, .bh_ignored bh-label, .bh_partial bh-label {
				display: block;
			}
			bh-frame, bh-label {
				z-index: var(--bh-layer, 6);
			}
			/* !important: some shops set pointer-events on everything in their
			   grid (Difmark), and the marking must never take a click. */
			bh-frame {
				position: absolute;
				inset: 0;
				pointer-events: none !important;
				box-sizing: border-box;
				border: var(--bh-outline-width) var(--bh-outline-style) var(--bh-color);
				border-radius: inherit;
			}
			bh-label {
				position: absolute;
				top: 0;
				left: 0;
				right: var(--bh-band-right, 0);   /* sites can keep room for their own buttons */
				pointer-events: none !important;
				box-sizing: border-box;
				padding: 6px 12px;
				text-align: right;
				font: 800 12px/1 sans-serif;
				letter-spacing: 0.12em;
				background: var(--bh-color);
				color: var(--bh-label-text-color);
				box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45);
			}
			bh-label::before {
				content: var(--bh-label);
			}

			/* Pack menu: the script's own elements, styled like the corner panel. */
			bh-pack-menu, bh-pack-head, bh-pack-row, bh-pack-dot, bh-pack-name, bh-pack-tag, .bh_pack_row {
				all: initial;
			}
			bh-pack-menu {
				position: fixed;
				z-index: 2147483000;
				display: block;
				width: 280px;
				max-height: 60vh;
				overflow-y: auto;
				padding: 6px 0;
				background: #171d25;
				border: 1px solid #3a4655;
				border-radius: 6px;
				box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
				font: 13px sans-serif;
				color: #ddd;
			}
			bh-pack-head {
				display: block;
				padding: 6px 12px 8px;
				margin-bottom: 4px;
				border-bottom: 1px solid #2a3440;
				font: 11px sans-serif;
				letter-spacing: 0.08em;
				color: #9aa;
			}
			.bh_pack_row {
				display: flex;
				align-items: center;
				gap: 8px;
				padding: 6px 12px;
				font: 13px sans-serif;
				color: #ddd;
				cursor: default;
			}
			a.bh_pack_row {
				cursor: pointer;
			}
			a.bh_pack_row:hover {
				background: #2a475e;
				color: #fff;
			}
			bh-pack-dot {
				display: block;
				flex: none;
				box-sizing: border-box;
				width: 10px;
				height: 10px;
				border-radius: 50%;
				border: 1px solid #556;
			}
			bh-pack-dot.owned   { background: var(--bh-color-owned); border: none; }
			bh-pack-dot.wished  { background: var(--bh-color-wished); border: none; }
			bh-pack-dot.ignored { border: 2px dashed var(--bh-color-ignored); }
			bh-pack-name {
				display: block;
				color: inherit;
				font: inherit;
			}
			bh-pack-tag {
				display: block;
				margin-left: auto;
				font: 700 10px sans-serif;
				letter-spacing: 0.08em;
				color: #9aa;
			}
			bh-pack-tag.owned   { color: var(--bh-color-owned); }
			bh-pack-tag.wished  { color: var(--bh-color-wished); }
			bh-pack-tag.ignored { color: var(--bh-color-ignored); }

			/* The Steam button stays visible on any picture: a light edge and a
			   shadow around Steam's dark icon. !important: shops style links and
			   pictures broadly (sizes, borders, filters). */
			/* A key whose region leaves out the user's country (markRegion):
			   bottom-left on the cover, clear of the Steam button. */
			bh-region { position: absolute; left: 0; bottom: 0; z-index: 8; padding: 3px 7px; border-top-right-radius: 4px; background: #e5534b; color: #fff; font: bold 10px/1.2 Arial, sans-serif; letter-spacing: 0.08em; pointer-events: auto; cursor: help; }
			/* Key page rows without a cover (markKeyItemBadge): the state in
			   words, then the Steam button. Nothing shows until it's checked. */
			bh-badge { display: flex; align-items: center; gap: 6px; width: fit-content; margin-top: 4px; font: bold 11px/1 Arial, sans-serif; letter-spacing: 0.08em; }
			/* The words say it: no outline from the marking rules above. */
			.bh_basic_style bh-badge.bh_key_item, bh-badge.bh_key_item.bh_key_item { outline: none !important; }
			bh-badge::before { padding: 3px 6px; border-radius: 3px; }
			bh-badge.bh_checked::before { content: "NOT OWNED"; border: 1px solid #8ea2b8; color: #c6d4df; }
			bh-badge.bh_owned::before { content: "OWNED"; border: 0; background: #22e07a; color: #0f1924; }
			bh-badge.bh_wished::before { content: "WISHLIST"; border: 0; background: #3db8ff; color: #0f1924; }
			bh-badge.bh_ignored::before { content: "IGNORED"; border: 1px dashed #9a9a9a; background: none; color: #9a9a9a; }
			bh-badge.bh_partial::before { content: "PARTLY OWNED"; border: 0; background: #c792ff; color: #0f1924; }
			bh-badge.bh_pack::before { content: var(--bh-label); }
			bh-badge .bh_steamlink img { width: 18px; height: 18px; }
			.bh_steamlink {
				display: inline-block;
				box-sizing: content-box !important;
				border: 1.5px solid rgba(255, 255, 255, 0.9) !important;
				border-radius: 4px !important;
				background: #171a21 !important;
				box-shadow: 0 1px 4px rgba(0, 0, 0, 0.75) !important;
				overflow: hidden;
				line-height: 0;
			}
			.bh_steamlink:hover {
				border-color: #fff !important;
				box-shadow: 0 1px 6px rgba(0, 0, 0, 0.9) !important;
			}
			.bh_steamlink img {
				display: block !important;
				width: var(--bh-steamlink-size) !important;
				height: var(--bh-steamlink-size) !important;
				max-width: none !important;
				margin: 0 !important;
				padding: 0 !important;
				border: 0 !important;
				filter: none !important;
				opacity: 1 !important;
			}
			/* Key shop cards (markKeyShopCard): marked on the cover, so no
			   outline on the card; the Steam button bottom-right of the cover. */
			.bh_basic_style .bh_keyshop_card.bh_owned,
			.bh_basic_style .bh_keyshop_card.bh_wished,
			.bh_basic_style .bh_keyshop_card.bh_ignored,
			.bh_basic_style .bh_keyshop_card.bh_partial {
				outline: none !important;
			}
			.bh_steamlink.bh_cover_steamlink {
				position: absolute !important;
				right: 4px;
				bottom: 4px;
				z-index: 7 !important;
				line-height: 0;
			}
		`);
	}

	// The script starts as soon as the page does (@run-at document-start),
	// before the page has a <body>. Styles, settings, the Steam data and
	// Fanatical's data hook start straight away; the panel and the site's
	// marking wait until the page's HTML has been read.
	// Each step runs on its own: if the panel can't be built, the Steam data
	// is still fetched, marking still runs, and a plain notice offers the
	// report instead.
	// Steam's own game pages get only a light loader: no panel, no site rules,
	// no region or key finder; just the marking of the SteamPeek list that
	// Augmented Steam adds to "More like this" (section#steampeek, one
	// li > a[href="/app/<id>/"] per game, drawn after the page has loaded).
	// Never filtered (bh_key_item): there's no panel here to switch it off.
	// The Steam button sits above the price bar along the link's bottom.
	function startSteamStoreLoader() {
		guard("start-up: styles", addMarkingStyles)();
		guard("start-up: settings", applySettings)();
		GM_addStyle("#steampeek li a.bh_card > .bh_cover_steamlink { bottom: 42px; }");
		guard("start-up: Steam data", () => {
			refreshSteamDataIfOld().catch(steamRefreshFailed);
		})();
		function markSteamPeek() {
			// The entry's own link, not the Steam button put inside it.
			for (const link of document.querySelectorAll('#steampeek li > a[href*="/app/"]:not(.bh_already_processed):not(.bh_steamlink)')) {
				const match = steamMatchIn(link.getAttribute("href"));
				const card = link.closest("li");
				if (!match || !card) continue;
				link.classList.add("bh_already_processed");
				card.classList.add("bh_key_item");
				recordItem(link.querySelector("img")?.alt.replace(/\s+banner$/, "") || `app ${match.id}`, "SteamPeek list (Augmented Steam), its Steam ID", match);
				markOnCover(card, link, match);
			}
		}
		const start = () => watchAllForChanges("body", markSteamPeek, 1000);
		if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once: true});
		else start();
	}

	function main() {
		if (location.hostname === "store.steampowered.com") {
			startSteamStoreLoader();
			return;
		}
		guard("start-up: styles", addMarkingStyles)();
		guard("start-up: settings", applySettings)();
		guard("start-up: Steam data", () => {
			refreshSteamDataIfOld().catch(steamRefreshFailed).finally(() => thePanel?.update());
		})();
		if (siteHostname() === "fanatical.com") guard("start-up: Fanatical data hook", installFanaticalDataHook)();
		const startPage = () => {
			guard("start-up: panel", addBundleHelperUI)();
			if (!thePanel?.host.isConnected) guard("start-up: notice", showFallbackNotice)();
			guard("start-up: site", processSite)();
			guard("start-up: region", () => applyRegion().catch(logFailure("region")))();
		};
		if (document.readyState === "loading") {
			document.addEventListener("DOMContentLoaded", startPage, {once: true});
		} else {
			startPage();
		}
	}

	main();

})();
