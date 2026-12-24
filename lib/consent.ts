// The visitor's cookie choice and the Google Consent Mode v2 primitives (basic implementation).
// Adapted from the Sri Siam site (solution-sst-website lib/consent.ts). The tag configuration
// itself (ids, cookie_domain "none") stays in components/Analytics.tsx, CLAUDE.md rule 1.
//
// Rules this file enforces:
// - Nothing is pushed for Google until grantConsent() is called (a visitor's Accept, now or
//   stored), and the first command ever pushed to dataLayer is the consent default (all denied).
//   gtag.js itself is requested by Analytics.tsx only after the update to granted.
// - Accept is measurement only: ad_storage, ad_user_data and analytics_storage granted;
//   ad_personalization (remarketing) stays denied. analytics_storage was denied until
//   2026-12-24, when Google Analytics was given its cookies after Accept (banner v4).
// - Every access to web storage is wrapped: if storage fails there is no stored choice, and a
//   choice that cannot be saved loads nothing.

import { forgetClick } from "@/lib/clickstore";
import { SITE } from "@/lib/site";

export type Choice = "granted" | "denied";

/**
 * Versioned with the banner wording (lib/site.ts googleAds.consentVersion), so an Accept given to
 * older words does not count. Older keys ("ttd-consent", which held a bare "granted"/"denied"
 * from the advanced-mode banner, and any other "ttd-consent:*") are deleted on load, except a Reject
 * still within its days: visitor counts honour it until there is a new answer (earlierReject).
 */
const KEY_PREFIX = "ttd-consent";
/**
 * The undated key's Reject counts until 26 May 2027: 182 days after 25 November 2026, the last day that banner
 * was shown, so no such Reject can be younger. /cookies and /privacy state the date. After it, this and
 * undatedReject can go.
 */
const UNDATED_UNTIL = Date.UTC(2027, 4, 26);
export const CONSENT_VERSION = SITE.googleAds.consentVersion;
export const CONSENT_STORAGE_KEY = `${KEY_PREFIX}:${CONSENT_VERSION}`;
/** How long a choice is honoured; after this the banner asks again. /cookies states it. */
export const CONSENT_MAX_AGE_DAYS = 182;
/** Fired on window right after a choice is written in this page (other tabs get a storage event). */
export const CONSENT_CHANGE_EVENT = "ttd-consent:change";

const DAY_MS = 86_400_000;
/** Google's cookies on this site: Ads (_gcl_*, _gac_*) and Analytics (_ga, _ga_<id>). */
const GOOGLE_COOKIE = /^(_gcl_|_gac_|_ga)/;
/** Google Ads keeps a copy of the click reference in web storage (_gcl_ls). */
const GOOGLE_STORAGE_KEY = /^_gcl_/;

const DENIED = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
} as const;
// Measurement only (/cookies and /privacy say so). For remarketing, ad_personalization
// would be "granted" here, and the banner and both pages would have to say that Google uses it for ads.
const GRANTED = {
  ad_storage: "granted",
  ad_user_data: "granted",
  ad_personalization: "denied",
  analytics_storage: "granted",
} as const;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

// ---- stored choice ------------------------------------------------------------------

/** False if the browser blocks localStorage: then no choice can be remembered (components/Analytics.tsx). */
export function storageReadable(): boolean {
  try {
    window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function readChoice(now: number = Date.now()): Choice | null {
  return readStored(now)?.choice ?? null;
}

/** Epoch ms of the stored choice, or null if there is none that counts. */
export function readChoiceTime(now: number = Date.now()): number | null {
  return readStored(now)?.at ?? null;
}

/**
 * The choice stored under another version's key, because another open tab runs newer (or older) banner
 * wording: "granted" if any of them is an Accept. It never counts as this version's choice. It tells a
 * tab that is out of date that what an Accept left is not its to delete, and not to ask again.
 */
export function otherVersionChoice(now: number = Date.now()): Choice | null {
  let found: Choice | null = null;
  try {
    const store = window.localStorage;
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (!k?.startsWith(`${KEY_PREFIX}:`) || k === CONSENT_STORAGE_KEY) continue;
      const c = readStored(now, k)?.choice;
      if (c === "granted") return c;
      found = c ?? found;
    }
  } catch {
    // storage blocked: nothing is stored
  }
  return found;
}

/**
 * A Reject given to another version of the words, within its days. It is not this version's choice, so the
 * notice asks again, but nothing is counted (lib/counts.ts) until there is a new answer.
 */
export function earlierReject(now: number = Date.now()): boolean {
  return otherKeys().some((k) => isReject(k, now));
}

function isReject(key: string, now: number = Date.now()): boolean {
  return key === KEY_PREFIX ? undatedReject(now) : readStored(now, key)?.choice === "denied";
}

function undatedReject(now: number): boolean {
  try {
    return now < UNDATED_UNTIL && window.localStorage.getItem(KEY_PREFIX) === "denied";
  } catch {
    return false;
  }
}

/** The visitor turned counts back on without answering the notice: that Reject is over. */
export function dropEarlierReject(): void {
  otherKeys()
    .filter((k) => isReject(k))
    .forEach((k) => window.localStorage.removeItem(k));
}

/** Every key that holds, or once held, a choice under another version. Empty if storage is blocked. */
function otherKeys(): string[] {
  try {
    return Object.keys(window.localStorage).filter((k) => (k === KEY_PREFIX || k.startsWith(`${KEY_PREFIX}:`)) && k !== CONSENT_STORAGE_KEY);
  } catch {
    return [];
  }
}

function readStored(now: number, key: string = CONSENT_STORAGE_KEY): { choice: Choice; at: number } | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const s = JSON.parse(raw) as { choice?: unknown; at?: unknown };
    if (s.choice !== "granted" && s.choice !== "denied") return null;
    if (typeof s.at !== "number" || !Number.isFinite(s.at)) return null;
    if (now - s.at > CONSENT_MAX_AGE_DAYS * DAY_MS || s.at - now > DAY_MS) return null;
    return { choice: s.choice, at: s.at };
  } catch {
    return null;
  }
}

/** true only if the choice was saved and reads back the same. Tells this page either way. */
export function writeChoice(choice: Choice): boolean {
  let saved = false;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ choice, at: Date.now() }));
    saved = readChoice() === choice;
  } catch {
    saved = false;
  }
  // A choice that could not be saved must not leave the earlier one standing. Only then: removing it
  // first would let another open tab see a moment with no choice at all.
  if (!saved) {
    try {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    } catch {
      // storage blocked: there is nothing stored to remove
    }
  }
  // One answer at a time: the latest replaces any given in a tab with other banner words, so a Reject
  // here also ends an Accept given there. After the write, so no tab sees a moment without an answer.
  // A Reject that could not be saved leaves an earlier Reject in place.
  dropOldChoices(choice === "denied" && !saved);
  try {
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  } catch {
    // never let this get in the way of the choice itself
  }
  return saved;
}

/**
 * Deletes choices stored under any other version's key: on every new choice, and at page load (an Accept given to
 * older wording does not count). keepReject, at page load: a Reject within its days stays (earlierReject).
 */
export function dropOldChoices(keepReject = false): void {
  for (const k of otherKeys()) {
    if (!keepReject || !isReject(k)) window.localStorage.removeItem(k);
  }
}

// ---- gtag ---------------------------------------------------------------------------------

let started = false; // dataLayer exists and the consent default is in it

// The standard gtag snippet: gtag.js reads `arguments` objects from dataLayer, not arrays.
export function gtag(..._args: unknown[]): void {
  void _args;
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

/** Accept: consent default (all denied, once per page), then the update to measurement only. */
export function grantConsent(): void {
  if (!started) {
    started = true;
    gtag("consent", "default", DENIED);
  }
  gtag("consent", "update", GRANTED);
}

/**
 * Reject or withdrawal: back to denied if the tag ever started in this page, and delete Google's storage
 * and the ad click, unless keepStorage: they belong to another version's Accept (otherVersionChoice).
 */
export function denyConsent(keepStorage = false): void {
  if (started) gtag("consent", "update", DENIED);
  if (!keepStorage) clearGoogleStorage();
}

/**
 * Deletes Google's cookies (_gcl_*, _gac_*, _ga*) on this host and every parent domain, and _gcl_*
 * keys in local and session storage, and the ad click reference this site keeps itself
 * (lib/clickstore.ts): all of it depends on the same Accept. Only deletes, never requests anything.
 */
export function clearGoogleStorage(): void {
  forgetClick();
  try {
    const names = document.cookie
      .split(";")
      .map((c) => c.split("=")[0].trim())
      .filter((n) => GOOGLE_COOKIE.test(n));
    if (names.length) {
      const parts = window.location.hostname.split(".");
      const domains = [""];
      for (let i = 0; i < parts.length - 1; i++) domains.push(parts.slice(i).join("."));
      for (const n of new Set(names)) {
        for (const d of domains) {
          document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/${d ? `; domain=${d}` : ""}`;
        }
      }
    }
  } catch {
    // cookies blocked: nothing to delete
  }
  for (const area of ["localStorage", "sessionStorage"] as const) {
    try {
      const store = window[area];
      const keys: string[] = [];
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (k && GOOGLE_STORAGE_KEY.test(k)) keys.push(k);
      }
      keys.forEach((k) => store.removeItem(k));
    } catch {
      // storage blocked: nothing to delete
    }
  }
}
