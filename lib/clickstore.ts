// The ad click reference kept after Accept (Q-KADS-014, 2026-12-23), so a reload, a new tab or a
// later visit can still end its WhatsApp messages [web-AD-<code>]. One record in localStorage:
// Google's reference, its type and when the visitor arrived from the ad. Nothing else.
//
// This file only reads, writes and deletes. Whether a click may be kept is decided by its callers:
// lib/clickref.ts writes only while consent holds, and lib/consent.ts deletes on every page load
// without an Accept, on Reject and on withdrawal. So this file must not import lib/consent.ts.
// Every storage access is wrapped: if storage fails there is no stored click, and nothing throws.

import { CLICK_ID, CLICK_ID_KINDS, type ClickIdKind } from "@/lib/landing";

/** Named on /cookies and /privacy, which read it from here. */
export const CLICK_STORAGE_KEY = "ttd-ad-click";

export interface AdClick {
  kind: ClickIdKind;
  id: string;
  /** Epoch ms of the arrival from the ad. */
  at: number;
}

const DAY_MS = 86_400_000;

/** True once the click is older than the days we say we keep it. */
export function clickExpired(click: AdClick, maxDays: number, now: number = Date.now()): boolean {
  return now - click.at > maxDays * DAY_MS;
}

/** The stored click if it is valid and not too old, or null. Only reads. */
export function peekClick(maxDays: number, now: number = Date.now()): AdClick | null {
  try {
    const raw = window.localStorage.getItem(CLICK_STORAGE_KEY);
    const click = raw === null ? null : parse(raw);
    return click && click.at <= now + DAY_MS && !clickExpired(click, maxDays, now) ? click : null;
  } catch {
    return null;
  }
}

/** The same, and a record that is not valid, or is too old, is deleted. */
export function recallClick(maxDays: number, now: number = Date.now()): AdClick | null {
  const click = peekClick(maxDays, now);
  if (!click && hasStoredClick()) forgetClick();
  return click;
}

function parse(raw: string): AdClick | null {
  try {
    const { kind, id, at } = JSON.parse(raw) as { kind?: unknown; id?: unknown; at?: unknown };
    const known = CLICK_ID_KINDS.find((k) => k === kind);
    if (!known || typeof id !== "string" || !CLICK_ID.test(id)) return null;
    if (typeof at !== "number" || !Number.isFinite(at)) return null;
    return { kind: known, id, at };
  } catch {
    return null;
  }
}

/** Replaces the stored click. False if it could not be saved; the older one is then deleted, not left to win later. */
export function rememberClick({ kind, id, at }: AdClick): boolean {
  try {
    window.localStorage.setItem(CLICK_STORAGE_KEY, JSON.stringify({ kind, id, at }));
    return true;
  } catch {
    forgetClick();
    return false;
  }
}

export function forgetClick(): void {
  try {
    window.localStorage.removeItem(CLICK_STORAGE_KEY);
  } catch {
    // storage blocked: nothing to delete
  }
}

/** True if there is a record at all, valid or not: a cheap test before lib/clickref.ts is loaded. */
export function hasStoredClick(): boolean {
  try {
    return window.localStorage.getItem(CLICK_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}
