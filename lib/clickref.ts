// Ad click code ("option B" of the full-loop design, Appendix A), adapted from the Sri Siam site
// (solution-sst-website lib/clickref.ts). On a visit that landed from a Google ad with gclid, gbraid
// or wbraid, or a later visit within keepDays of one, and only while the visitor has accepted on the
// cookie banner, every WhatsApp chat link ends [web-AD-<code>]; a WhatsApp press posts the code and Google's click
// reference to this shop's own bot, which uses them to report bookings from the ad to Google Ads;
// and components/Analytics.tsx sends the same code to Google as the conversion's transaction_id.
//
// Loaded only by components/AdSource.tsx, only on an ad visit or when a click is stored, and only while lib/site.ts
// googleAds.clickRef.endpoint is set: with it empty, no code exists anywhere (Lead's ruling,
// matching Sri Siam), so the code, the POST and transaction_id switch on together.
//
// Rules this file enforces:
// - No code is shown and nothing is sent unless consent holds (the stored choice is Accept, read
//   fresh through lib/consent.ts under the key for the current banner wording) and there is a click
//   reference matching lib/landing.ts CLICK_ID, from the landing address or stored by an earlier page.
// - While consent holds, the click reference and its arrival time are kept in localStorage
//   (lib/clickstore.ts) for at most keepDays. The code is never stored: it is worked out again.
// - Reject or withdrawal: the stored click is deleted, the code is dropped, every link goes back at
//   once to [web-AD] (ad visit) or its own tag (later visit), and nothing more is sent.
// - [web-CR] (job application) links are never touched (lib/whatsapp.ts adTagApplies).
// - At most one POST per code per page load, on a WhatsApp press, to the one configured endpoint.
//   It never delays, blocks or waits for anything, and the response is not read.

import { CLICK_STORAGE_KEY, clickExpired, forgetClick, peekClick, recallClick, rememberClick, type AdClick } from "@/lib/clickstore";
import { CONSENT_CHANGE_EVENT, CONSENT_STORAGE_KEY, otherVersionChoice, readChoice, readChoiceTime } from "@/lib/consent";
import { bannerRuns } from "@/lib/consent-open";
import { CLICK_ID, CLICK_ID_KINDS, landingUrl } from "@/lib/landing";
import { CLICK_CODE_ALPHABET, adTagApplies, chatLinkWithTag, readChatLinkTag } from "@/lib/whatsapp";

export interface ClickRefConfig {
  /** This shop's own bot route (lib/site.ts googleAds.clickRef.endpoint). */
  endpoint: string;
  /** This shop's id, equal to the bot's SHOP_ID: sent as "site" and mixed into the code. */
  site: string;
  /** Version of the cookie banner wording the visitor accepted (lib/site.ts googleAds.consentVersion). */
  cv: string;
  /** The tag every chat link gets on an ad visit ("AD"). */
  adTag: string;
  /** Days after the arrival from the ad that a click may be kept and used (lib/site.ts googleAds.clickRef.keepDays). */
  keepDays: number;
  /** This visit's own landing address was an ad's: without a code its links say [web-AD], not their own tag. */
  adVisit: boolean;
}

const CODE_LENGTH = 8;
const SURFACE = /^[A-Z]{1,2}$/;
const MAX_BODY_BYTES = 768;
/**
 * What Accept grants for advertising user data (lib/consent.ts GRANTED: measurement only, no
 * remarketing). Sent with each click reference so the bot can pass it on with the upload.
 */
const CONSENT = { ad_user_data: "granted", ad_personalization: "denied" } as const;

/**
 * The code for one ad click: SHA-256 of "clickref-v1|<site>|<kind>|<id>" (UTF-8); character i
 * (0..7) is CLICK_CODE_ALPHABET[digest byte i mod 27]. Same click, same code, in every tab and on
 * every press. The bot recomputes it and drops a record that does not match.
 */
export async function deriveCode(site: string, kind: string, id: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`clickref-v1|${site}|${kind}|${id}`)));
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) code += CLICK_CODE_ALPHABET[digest[i] % CLICK_CODE_ALPHABET.length];
  return code;
}

/**
 * Consent holds while the stored choice is Accept: the same test Analytics.tsx uses to load the tag. Read fresh.
 * Not while no banner runs (it crashed): then the Accept could not be taken back.
 */
function consented(): boolean {
  return bannerRuns() && readChoice() === "granted";
}

let cfg: ClickRefConfig | null = null;
/** The click in use, from this visit or an earlier one. Set only while consent holds. */
let click: AdClick | null = null;
/** The click in this page's own landing address; see landingClick. Read once. */
let own: AdClick | "none" | "malformed" | undefined;
/** Set only while consent holds and the code is ready. */
let code: string | null = null;
/** When another tab was last seen to have deleted the stored click; 0 if never. */
let deletedAt = 0;
/** Codes already posted in this page load. */
const sent = new Set<string>();

function landingClick(): AdClick | "none" | "malformed" {
  if (own !== undefined) return own;
  own = "none";
  try {
    const p = new URL(landingUrl()).searchParams;
    for (const kind of CLICK_ID_KINDS) {
      const id = p.get(kind);
      if (id === null) continue;
      own = CLICK_ID.test(id) ? { kind, id, at: landedAt() } : "malformed";
      break;
    }
  } catch {
    // no readable landing address: no click reference
  }
  return own;
}

function sameClick(a: AdClick | null, b: AdClick | null): boolean {
  return !!a && !!b && a.kind === b.kind && a.id === b.id;
}

/** This page is an old address opened again (reload, Back), so its click is not a new one. */
function revisited(): boolean {
  try {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    return nav?.type === "reload" || nav?.type === "back_forward";
  } catch {
    return false;
  }
}

/** The click to use, stored if it is this page's own and new. Call only while consent holds. */
function resolveClick({ keepDays, adVisit }: ClickRefConfig): AdClick | null {
  const stored = recallClick(keepDays);
  const mine = landingClick();
  // An ad address whose click we cannot read, or that has none (utm only), is a different click from
  // the stored one: use neither. The stored one stays for later visits.
  if (mine === "malformed" || (mine === "none" && adVisit)) return null;
  if (mine === "none" || clickExpired(mine, keepDays)) return stored;
  // Same click: the stored one has the first arrival time, so opening it again does not add days.
  // A different one: the newer wins, and reloading an old tab does not make its click newer.
  if (stored && (sameClick(stored, mine) || stored.at >= mine.at || revisited())) return stored;
  // An old address opened again with nothing stored, under an Accept from before: the click was kept
  // for its time and deleted, and a reload must not start the days again. An Accept given in this page
  // is newer than the page, so it still counts. The same goes for a click another tab has deleted.
  if (!stored && (readChoiceTime() ?? 0) < Math.max(revisited() ? mine.at : 0, deletedAt)) return null;
  rememberClick(mine); // if it cannot be saved, it still works for this page
  return mine;
}

function setCode(next: string | null): void {
  if (next === code) return;
  code = next;
  retagAll();
}

/**
 * On start and on every consent change: code on while consent holds, off at once otherwise. After a withdrawal only this page's own landing click can
 * come back with a new Accept; a click recalled from storage is gone.
 */
function update(): void {
  if (!cfg) return;
  const held = consented();
  // Not if another version's Accept stands: this tab is out of date, and the click is that tab's.
  // Nor if this version's Accept stands and only the banner is missing.
  const choice = readChoice();
  if (!held && choice !== "granted" && (choice !== null || otherVersionChoice() !== "granted")) forgetClick();
  setClick(held ? resolveClick(cfg) : null);
}

/**
 * Another tab changed the stored click. Only reads: a tab that answered such a change with a write or a
 * deletion could set two tabs with different banner versions undoing each other without end.
 */
function followStoredClick(): void {
  if (!cfg) return;
  const stored = peekClick(cfg.keepDays);
  if (!stored) deletedAt = Date.now();
  const mine = landingClick();
  const unnamed = mine === "malformed" || (mine === "none" && cfg.adVisit); // as in resolveClick
  setClick(consented() && !unnamed ? stored : null);
}

/** Makes this the click in use, and puts its code (or none) on the links. */
function setClick(next: AdClick | null): void {
  if (!cfg) return;
  const same = sameClick(next, click);
  click = next;
  if (same && code) return;
  setCode(null);
  if (!next) return;
  deriveCode(cfg.site, next.kind, next.id)
    .then((v) => {
      // Consent or the click may have changed while this was worked out.
      if (consented() && sameClick(next, click)) setCode(v);
    })
    .catch(() => {
      // no Web Crypto (not a secure context): the links keep their tags and nothing is sent
    });
}

/** The code on the links may still be used: consent holds and the click is not too old. */
function codeHolds(): boolean {
  return !!cfg && !!click && consented() && !clickExpired(click, cfg.keepDays);
}

/** Any tag -> [web-AD-<code>] while there is a code; otherwise [web-AD] on an ad visit, the link's own tag on any other. */
function retag(a: HTMLAnchorElement): void {
  if (!cfg) return;
  const t = readChatLinkTag(a.href);
  if (!t || !adTagApplies(t, window.location.pathname)) return;
  // The link's own tag, sent as "surface" (AdSource records it too). A visible tag other than the
  // ad tag is always the link's own, so it wins over anything recorded before.
  if (t.tag !== cfg.adTag) a.dataset.waTag = t.tag;
  const want = code ? `${cfg.adTag}-${code}` : cfg.adVisit ? cfg.adTag : (a.dataset.waTag ?? t.tag);
  const have = t.code ? `${t.tag}-${t.code}` : t.tag;
  if (want === have) return;
  a.href = chatLinkWithTag(t, want);
}

function retagAll(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="https://wa.me/"]').forEach(retag);
}

/** Epoch ms of this visit's first page load (in-site page changes keep the document, so this does not move). */
function landedAt(): number {
  const t = typeof performance !== "undefined" ? performance.timeOrigin : NaN;
  return Number.isFinite(t) ? Math.round(t) : Date.now();
}

/** A press on a chat link whose message carries the current code: one POST per code per page load. */
function send(a: HTMLAnchorElement): void {
  const c = click;
  const k = code;
  if (!cfg || !cfg.endpoint || !c || !k || sent.has(k) || !codeHolds()) return;
  const t = readChatLinkTag(a.href);
  if (!t || t.tag !== cfg.adTag || t.code !== k) return;
  // Unknown surface: send nothing rather than a guess.
  const surface = a.dataset.waTag ?? "";
  if (!SURFACE.test(surface)) return;
  const body = JSON.stringify({ v: 1, site: cfg.site, code: k, kind: c.kind, id: c.id, surface, landed: c.at, consent: CONSENT, cv: cfg.cv });
  if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) return;
  sent.add(k);
  try {
    // text/plain keeps it a simple request (no preflight); keepalive lets it finish after the jump to WhatsApp.
    void fetch(cfg.endpoint, { method: "POST", keepalive: true, credentials: "omit", headers: { "Content-Type": "text/plain" }, body }).catch(() => {});
  } catch {
    // never let this get in the way of the click
  }
}

// Capture phase, registered after AdSource's own listener, so it sees the [web-AD] rewrite and adds
// the code before the browser follows the link. Links that appear later (menus, dialogs) are caught here.
// The code is checked again first: a tab can stay open past keepDays, or past the choice's own limit.
function onActivateCapture(e: Event): void {
  const a = (e.target as Element | null)?.closest?.("a");
  if (!(a instanceof HTMLAnchorElement)) return;
  if (code && !codeHolds()) update();
  retag(a);
}

// Bubble phase, after every rewrite: reads the tag actually sent. Never prevents or delays the navigation.
function onPress(e: MouseEvent): void {
  if (e.type === "auxclick" && e.button !== 1) return;
  const a = (e.target as Element | null)?.closest?.("a");
  if (a instanceof HTMLAnchorElement) send(a);
}

// A choice in this page (lib/consent.ts writeChoice) fires CONSENT_CHANGE_EVENT; one made in another
// tab arrives as a storage event, and so does a change to the stored ad click.
function onStorage(e: StorageEvent): void {
  if (e.key === CLICK_STORAGE_KEY) followStoredClick();
  else if (e.key === CONSENT_STORAGE_KEY || e.key === null) update();
}

// A page brought back from the back/forward cache got no storage events while it was away: a Reject
// then an Accept made elsewhere would otherwise leave it holding the deleted click.
function onPageShow(e: PageTransitionEvent): void {
  if (e.persisted) update();
}

/**
 * Called by AdSource on every page of an ad visit, after its own [web-AD] rewrite, and on any page
 * while a click is stored. The first call with something to work on (the endpoint set, and a click
 * in the landing address or, with consent, a stored one) starts the listeners; from then on every
 * call rewrites the links on the page.
 */
export function startClickRef(config: ClickRefConfig): void {
  if (!cfg) {
    if (!config.endpoint || !config.site || !config.cv) return;
    // Read first whatever the address says: this is also what deletes a stored click that is too old.
    const stored = consented() ? recallClick(config.keepDays) : null;
    const mine = landingClick();
    if (mine === "malformed" || (mine === "none" && (config.adVisit || !stored))) return;
    cfg = config;
    document.addEventListener("click", onActivateCapture, true);
    document.addEventListener("auxclick", onActivateCapture, true);
    document.addEventListener("contextmenu", onActivateCapture, true);
    document.addEventListener("click", onPress);
    document.addEventListener("auxclick", onPress);
    window.addEventListener(CONSENT_CHANGE_EVENT, update);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    update();
  }
  retagAll();
}
