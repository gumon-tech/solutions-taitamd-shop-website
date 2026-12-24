"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CONSENT_STORAGE_KEY,
  clearGoogleStorage,
  denyConsent,
  dropOldChoices,
  grantConsent,
  gtag,
  otherVersionChoice,
  readChoice,
  storageReadable,
  writeChoice,
  type Choice,
} from "@/lib/consent";
import { onOpenCookieSettings } from "@/lib/consent-open";
import { COUNTS_ON, noticeAnswered, noticeOpened } from "@/lib/counts";
import { hasClickId, landingUrl } from "@/lib/landing";
import { watchScroll } from "@/lib/scroll-more";
import { SITE } from "@/lib/site";
import { SOURCE_CAREERS, chatLinkWithTag, isWhatsAppBookingLink, readChatLinkTag } from "@/lib/whatsapp";

// Google Consent Mode v2, BASIC implementation (ads-and-web-standard §1.3, 2026-11-25). Until the
// visitor clicks Accept, now or on an earlier visit, nothing is requested from Google: no gtag.js,
// no googletagmanager / google-analytics / doubleclick request, no cookieless ping. Reject leaves
// it that way. Accept is measurement only: ad_storage, ad_user_data and analytics_storage granted,
// ad_personalization denied (lib/consent.ts), then gtag.js loads once with the Google Ads tag
// and GA4. GA4 is for analysis only and is not the source of the Ads conversion (standard §1.5);
// its lead events still fire, after Accept only, because KMKT keeps importing
// whatsapp_booking_click until the Ads tag's own conversion has matched it for 14 days.
//
// Until 2026-11-25 this file ran ADVANCED mode: the tag loaded on every visit and sent cookieless
// pings before consent, and Accept granted everything including ad_personalization. The banner
// wording changed with it, so the stored key moved to ttd-consent:v2 and older answers are deleted.
// v3 since 2026-12-23: the banner says the ad click reference is kept after Accept (lib/clickref.ts).
// v4 since 2026-12-24: analytics_storage is granted on Accept, so GA4 sets _ga and _ga_<id>, and the
// banner says that visits are measured including whether the visitor has been here before.
// v5 since 2026-12-24: the banner also says that visits are counted by default (lib/counts.ts). That is
// separate from this file: nothing here reads the counts, and nothing there reaches Google.
export const GA_ID = "G-R8SGQ58R5E";
const { tagId: ADS_ID, whatsappConversion, conversionValue, currency, clickRef, consentLayout } = SITE.googleAds;

let loaded = false; // gtag.js was requested in this page
let accepted = false; // the visitor's current answer in this page

// Anyone who accepted before the host-only switch still carries a .taitam-d.com
// cookie that surfaces on the Academy subdomain. Clear those once, on the
// parent domain, so the leak drains instead of lingering for its two-year life.
// Runs on every load whatever the choice: it only deletes, never requests anything.
function dropWideCookies() {
  const parent = location.hostname.replace(/^www\./, "");
  for (const raw of document.cookie.split(";")) {
    const name = raw.trim().split("=")[0];
    if (!name.startsWith("_ga")) continue;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${parent}`;
  }
}

// gtag.js stops sending for an id whose window["ga-disable-<id>"] is true. Set on withdrawal, so
// GA4's automatic page views on in-site page changes stop too, not only our own events.
function setTagsDisabled(off: boolean) {
  const w = window as unknown as Record<string, unknown>;
  w[`ga-disable-${GA_ID}`] = off;
  w[`ga-disable-${ADS_ID}`] = off;
}

/** Accept. If anything in it throws, consent goes back to denied: it never stays granted by a half-done start. */
function loadTags() {
  try {
    startTags();
  } catch (e) {
    stopTags(true);
    throw e;
  }
}

/** Consent update first, then (once per page) gtag.js with both tags. */
function startTags() {
  grantConsent();
  if (loaded) setTagsDisabled(false);
  accepted = true;
  if (loaded) return;
  loaded = true;

  gtag("js", new Date());
  // "none" keeps every Google cookie host-only, for both tags. The default, "auto", writes to
  // .taitam-d.com, so an accept here would put _ga / _gcl_* on academy.taitam-d.com too — a
  // site that sets no cookies of its own and says so in its policy. CLAUDE.md rule 1.
  // page_location: an Accept given after an in-site page change has lost the click id from the
  // address bar, so the Ads tag is told the address the visit landed on (as on Sri Siam).
  const landing = landingUrl();
  gtag("config", ADS_ID, hasClickId(landing) ? { cookie_domain: "none", page_location: landing } : { cookie_domain: "none" });
  // Signals and ad personalisation off at the property too, so what /cookies and /privacy
  // say (not used to personalise adverts) does not depend on a console setting.
  gtag("config", GA_ID, { cookie_domain: "none", allow_google_signals: false, allow_ad_personalization_signals: false });

  if (document.getElementById("ttd-gtag")) return;
  const s = document.createElement("script");
  s.id = "ttd-gtag";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ADS_ID}`;
  document.head.appendChild(s);
}

/** Reject or withdrawal: consent back to denied, no more events, Google's cookies, _gcl_ storage and the stored ad click deleted. */
function stopTags(keepStorage = false) {
  accepted = false;
  if (loaded) setTagsDisabled(true);
  denyConsent(keepStorage);
}

// A wa.me link means one of two opposite things, and the difference is the whole
// point of the number: a link with a path (/447564292247, /qr/XXXX) opens a chat
// WITH US and is a lead; a bare wa.me/?text= opens the visitor's own contact list
// so they can forward the page to a friend, and is not.
// Matching on the hostname alone counted both as whatsapp_click (measured on
// production 2026-08-23: clicking the footer share button emitted the same event
// as the hero booking button, separable only by ep.link_url). Ads imports the
// event NAME, so a shared name would have had the campaign bidding for sharers at
// the price of bookers — Q-KMKT-001.
const SHARE_HOSTS = new Set(["www.facebook.com", "facebook.com", "twitter.com", "x.com"]);

function leadEventFor(href: string): string | null {
  if (href.startsWith("tel:")) return "phone_click";
  let u: URL;
  try {
    u = new URL(href, location.href);
  } catch {
    return null;
  }
  if (u.hostname === "wa.me") {
    // Trailing slashes only, never a real path, on the share variant.
    if (!u.pathname.replace(/^\/+|\/+$/g, "")) return "social_share_click";
    // Someone opening WhatsApp from the careers page is applying for a job, not booking a
    // treatment. The name is what Ads imports, so leaving them under the same one would have
    // the campaign bidding for job seekers at the price of customers — the same mistake the
    // share button made in August, arriving from a different direction (Q-KWEB-015, KMKT
    // agreed 2026-10-20). Their one condition: nothing may ever turn careers_enquiry_click
    // into a conversion action or key event, or this is undone at the console instead.
    return location.pathname.startsWith("/careers") ? "careers_enquiry_click" : "whatsapp_booking_click";
  }
  if (SHARE_HOSTS.has(u.hostname) && /sharer|intent/.test(u.pathname)) return "social_share_click";
  return null;
}

// Lead events and the Google Ads conversion, only while accepted and the tag is loaded. Bubble
// phase on document, so it runs after the capture-phase rewrites (AdSource, lib/clickref.ts) and
// reads the tag actually sent. It never prevents or delays the navigation.
function onLeadClick(e: MouseEvent) {
  if (!accepted || !loaded) return;
  if (e.type === "auxclick" && e.button !== 1) return;
  const a = (e.target as HTMLElement | null)?.closest?.("a");
  if (!a?.href) return;
  const t = readChatLinkTag(a.href);

  // GA4, as before but after Accept only. This listener is the only thing that fires
  // whatsapp_booking_click, which KMKT still imports into Ads until the Ads tag's own conversion
  // below has matched it for 14 days (standard §5). Delete it before then and the campaign stops
  // seeing enquiries while the site still works perfectly.
  if (e.type === "click") {
    const name = leadEventFor(a.href);
    // The ad click code (lib/clickref.ts) goes to Google Ads as the conversion's reference only,
    // never into GA4 as part of the link.
    const linkUrl = t?.code ? chatLinkWithTag(t, t.tag) : a.href;
    // send_to GA4 only: without it gtag also delivers the event to the Ads tag (seen 2026-11-25).
    if (name) gtag("event", name, { link_url: linkUrl, page_path: location.pathname, send_to: GA_ID });
  }

  // Google Ads "WhatsApp chat start (web)": chat links only (not share links, not tel:), never on
  // a [web-CR] job-application link (same rule as lib/whatsapp.ts adTagApplies). No enhanced
  // conversions, no user data.
  if (!isWhatsAppBookingLink(a.href) || t?.tag === SOURCE_CAREERS) return;
  const params: Record<string, string | number> = {
    send_to: whatsappConversion,
    value: conversionValue,
    currency,
    transport_type: "beacon",
  };
  // Only while lib/site.ts googleAds.clickRef.endpoint is set: the code exists only then.
  if (t?.code) params.transaction_id = t.code;
  try {
    gtag("event", "conversion", params);
  } catch {
    // never let measurement get in the way of the click
  }
}

/** Both answers: same size, 44px tall at least, one press. */
const CHOICE_BUTTON =
  "min-h-[44px] flex-1 rounded-full border text-sm font-semibold px-4 py-2 transition outline-none focus-visible:ring-2 focus-visible:ring-[#183d2d] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5efe3]";
// Colours by the owner's order (2026-12-23): the booking bar's cream box and green primary button for
// Accept; a light grey one for Reject, with dark text and a clear border so it never looks disabled.
const ACCEPT_BUTTON = `${CHOICE_BUTTON} border-[#183d2d] bg-[#183d2d] text-[#f7f3e9] hover:border-[#25563e] hover:bg-[#25563e]`;
const REJECT_BUTTON = `${CHOICE_BUTTON} border-[#5b6d62] bg-gray-200 text-[#183d2d] hover:border-[#183d2d] hover:bg-gray-300`;

/** The pages that explain the choice stay readable before it is made: always the bar there. */
const POLICY_PAGE = /^\/(cookies|privacy|terms)\/?$/;

/** Safari before 15.4 has no HTMLDialogElement at all, and naming it there throws. */
function isDialog(el: HTMLElement | null): el is HTMLDialogElement {
  return typeof HTMLDialogElement !== "undefined" && el instanceof HTMLDialogElement;
}

/**
 * The box, unless it could lock someone out: a browser that blocks storage would ask again on every
 * page, and one without <dialog> cannot show it. Those get the bar.
 */
function canUseModal(pathname: string): boolean {
  return (
    consentLayout === "modal" &&
    !POLICY_PAGE.test(pathname) &&
    storageReadable() &&
    typeof HTMLDialogElement !== "undefined" &&
    typeof HTMLDialogElement.prototype.showModal === "function"
  );
}

/** Stops the page scrolling behind the box, without a sideways jump where scrollbars take space. Returns the undo. */
function lockScroll(): () => void {
  const root = document.documentElement;
  const body = document.body;
  const before = { overflow: body.style.overflow, gutter: root.style.scrollbarGutter, padding: body.style.paddingRight };
  const bar = window.innerWidth - root.clientWidth;
  if (bar > 0) {
    if (typeof CSS !== "undefined" && CSS.supports("scrollbar-gutter", "stable")) root.style.scrollbarGutter = "stable";
    else body.style.paddingRight = `${bar}px`;
  }
  body.style.overflow = "hidden";
  return () => {
    body.style.overflow = before.overflow;
    root.style.scrollbarGutter = before.gutter;
    body.style.paddingRight = before.padding;
  };
}

export default function Analytics() {
  const pathname = usePathname();
  // Closed until storage has been read, so the banner never flashes for someone who already chose.
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<Choice | null>(null);
  const [reopened, setReopened] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const region = useRef<HTMLElement | null>(null);
  const words = useRef<HTMLDivElement | null>(null);
  const countsWords = useRef<HTMLParagraphElement | null>(null);
  const [modalFailed, setModalFailed] = useState(false);
  const answered = useRef(false); // a choice was made in this page, saved or not
  const closing = useRef(false); // the box is being closed by us, not by the browser
  const modal = open && !modalFailed && canUseModal(pathname);
  // Escape (or Back on Android) may only close it when an earlier choice stands. It is never a choice itself.
  const dismissible = reopened && current !== null;
  const dismiss = useRef(dismissible);
  dismiss.current = dismissible;

  // First load: a stored Accept loads the tags; anything else loads nothing and deletes Google's
  // storage and the stored ad click (left by an Accept to older words, or one since withdrawn or expired).
  useEffect(() => {
    // Read the landing address now, before any in-site page change drops its query: an Accept
    // given on a later page still passes it to the Ads tag (AdSource reads it too).
    landingUrl();
    // It leaves the page only if it crashed (components/BannerBoundary.tsx): without a banner an Accept
    // cannot be taken back, so the tags stop. What the Accept keeps stays for the next page.
    const leave = () => {
      document.removeEventListener("click", onLeadClick);
      document.removeEventListener("auxclick", onLeadClick);
      stopTags(true);
    };
    try {
      dropWideCookies();
      // Keeps a Reject given to older words: visitor counts still honour it (lib/counts.ts).
      dropOldChoices(COUNTS_ON);
      const c = readChoice();
      setCurrent(c);
      if (c === "granted") loadTags();
      else {
        clearGoogleStorage();
        if (c === null) setOpen(true);
      }
      document.addEventListener("click", onLeadClick);
      document.addEventListener("auxclick", onLeadClick);
    } catch (e) {
      // React has no clean-up to call for an effect that did not finish.
      leave();
      throw e;
    }
    return leave;
  }, []);

  // "Cookie settings" (footer, /privacy, /cookies) reopens the banner in place and moves focus to it.
  useEffect(
    () =>
      onOpenCookieSettings((el) => {
        opener.current = el;
        setCurrent(readChoice());
        setReopened(true);
        setOpen(true);
        requestAnimationFrame(() => region.current?.focus());
      }),
    [],
  );

  const close = useCallback(() => {
    // Closed natively first: while the box is modal nothing behind it can take the focus back.
    if (isDialog(region.current) && region.current.open) {
      closing.current = true;
      region.current.close();
    }
    setOpen(false);
    setReopened(false);
    const back = opener.current;
    opener.current = null;
    if (back?.isConnected) back.focus();
  }, []);

  // A choice made in another tab of this site applies here too (withdrawal stops the tags at once). A
  // page restored by Back got no storage events while it was away, so it reads the choice again.
  useEffect(() => {
    const sync = () => {
      const c = readChoice();
      // Answered in a tab with other banner words: this tab is out of date. It stops its own tags, leaves
      // what that Accept keeps, and does not ask again.
      const other = otherVersionChoice();
      setCurrent(c);
      if (c === "granted") loadTags();
      else stopTags(c === null && other === "granted");
      if (c !== null) close();
      else if (!answered.current && other === null) setOpen(true);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === CONSENT_STORAGE_KEY || e.key === null) sync();
    };
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) sync();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [close]);

  const decide = useCallback(
    (c: Choice) => {
      const saved = writeChoice(c);
      noticeAnswered(c);
      answered.current = true;
      // Reject, or an Accept that could not be saved: nothing loads, nothing is sent. The banner closes
      // for this page either way.
      if (c === "granted" && saved) loadTags();
      else stopTags();
      setCurrent(saved ? c : null);
      close();
    },
    [close],
  );

  // The bar: Escape closes it only when an earlier choice stands. The box handles its own below.
  useEffect(() => {
    if (!open || modal || !dismissible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, modal, dismissible, close]);

  // Reopened by someone who has already chosen, then left alone: do not follow them to the next page as
  // a box they must answer. An undecided visitor leaving /cookies, /privacy or /terms does get the box back.
  useEffect(() => {
    if (!dismiss.current || !canUseModal(pathname)) return;
    setOpen(false);
    setReopened(false);
    opener.current = null;
  }, [pathname]);

  // The box: a native modal dialog, so the page behind is inert and focus stays inside. Focus starts on
  // the box, not on Accept.
  useEffect(() => {
    const el = region.current;
    if (!modal || !isDialog(el)) return;
    const show = () => {
      closing.current = false;
      try {
        if (!el.open) el.showModal();
        el.focus();
      } catch {
        setModalFailed(true); // the bar instead
      }
    };
    const onCloseRequest = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      e.preventDefault();
      if (dismiss.current) close();
    };
    // Chrome lets a second Escape through whatever the page says: put the box back.
    const onClose = () => {
      if (closing.current) return;
      if (dismiss.current) close();
      else show();
    };
    // Back on Android may close it only when a choice already stands.
    el.setAttribute("closedby", dismiss.current ? "closerequest" : "none");
    el.addEventListener("keydown", onCloseRequest);
    el.addEventListener("cancel", onCloseRequest);
    el.addEventListener("close", onClose);
    const unlock = lockScroll();
    show();
    return () => {
      unlock();
      el.removeEventListener("keydown", onCloseRequest);
      el.removeEventListener("cancel", onCloseRequest);
      el.removeEventListener("close", onClose);
    };
  }, [modal, close]);

  // Where the words do not fit, they scroll and the two answers stay in view below them.
  useEffect(() => {
    if (open && words.current) return watchScroll(words.current);
  }, [open, modal, reopened]);

  // Visitor counts may start only once the words about them have been seen (lib/counts.ts checks that they
  // were). After the effects above, so the box is already showing.
  useEffect(() => {
    if (open) return noticeOpened(countsWords.current, !reopened);
  }, [open, modal, reopened]);

  // While the bar is open, keep focused elements clear of it and the booking bar under it (WCAG 2.4.11):
  // scroll-padding makes the page scroll a focused element above them, and the same space at the end
  // of the page lets the last links get there. Nothing above moves. As on Sri Siam.
  useEffect(() => {
    const el = region.current;
    if (!open || modal || !el) return;
    const root = document.documentElement;
    const body = document.body;
    const bar = document.getElementById("book-bar");
    const update = () => {
      // The bar is taller where its label wraps (320px wide): globals.css only knows the one-line height.
      if (bar?.offsetHeight) el.style.setProperty("--book-bar", `${bar.offsetHeight}px`);
      const px = `${Math.max(0, Math.ceil(window.innerHeight - el.offsetTop))}px`;
      root.style.scrollPaddingBottom = px;
      body.style.paddingBottom = px;
    };
    update();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    ro?.observe(el);
    if (bar) ro?.observe(bar);
    window.addEventListener("resize", update);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", update);
      root.style.scrollPaddingBottom = "";
      body.style.paddingBottom = "";
    };
  }, [open, modal]);

  if (!open) return null;

  // Two layouts, one content. The box (owner's order, 2026-12-23) asks for an answer before going on;
  // either answer is one press and the site is the same after both, so it is not a cookie wall. The
  // bar sits just above the sticky booking bar on phones, under the open phone menu (z-50), and may be
  // left unanswered. Using the site, scrolling, Escape or a press outside is never a choice.
  // Accept is green and Reject light grey; same size, same layer, one press each.
  // "None of this happens unless you accept" is about this measurement: the map on the home and contact
  // pages is a Google Maps frame that loads whatever the choice (see /privacy).
  // The second paragraph is the visitor counts: on by default, so it comes after that sentence and says so.
  // Words: this room's own ruling (Q-KWS-118). A change of meaning bumps consentVersion (lib/site.ts).
  const content = (
    <>
      <div ref={words} role="group" aria-labelledby="cookie-banner-title" className="cookie-words">
        <div className="flex items-baseline justify-between gap-3">
          <p id="cookie-banner-title" className="text-base font-semibold leading-tight">
            Your cookie choice
          </p>
          <Link href="/cookies" className="shrink-0 text-sm leading-tight underline text-[#6d5223] hover:text-[#183d2d]">
            Cookie Policy
          </Link>
        </div>
        <div id="cookie-banner-text" className={modal ? "mt-2 text-[15px] leading-normal" : "mt-0.5 text-sm leading-snug"}>
          <p>
            With your permission, we and Google use cookies to measure visits, including whether you have been here before, and our ads.{" "}
            {clickRef.endpoint
              ? `If you came from an ad, we also keep its click reference in your browser for up to ${clickRef.keepDays} days, share it with our booking assistant, and tell Google if you book or visit and what you paid. `
              : null}
            None of this happens unless you accept, and you can book either way.
          </p>
          {COUNTS_ON && (
            <p ref={countsWords} className={modal ? "mt-2" : "mt-1"}>
              Separately, and on by default, we count page views, button presses, phone or computer, the kind of
              site people come from, and slow or broken pages. We keep daily totals only, with no ID, to improve this
              website. Reject turns this off too, or you can{" "}
              <Link href="/cookies#visitor-counts" className="underline text-[#6d5223] hover:text-[#183d2d]">
                turn off just the counts
              </Link>
              .
            </p>
          )}
        </div>
        {dismissible && (
          <p className="mt-1 text-sm">
            Your current choice: {current === "granted" ? "Accepted. Reject stops this from now on." : "Rejected."}
          </p>
        )}
      </div>
      <div className={`cookie-answers ${modal ? "mt-4 flex gap-3" : "mt-2 flex gap-2 md:mt-3"}`}>
        <button type="button" onClick={() => decide("granted")} className={ACCEPT_BUTTON}>
          Accept
        </button>
        <button type="button" onClick={() => decide("denied")} className={REJECT_BUTTON}>
          Reject
        </button>
      </div>
    </>
  );
  const setRegion = (el: HTMLElement | null) => {
    region.current = el;
  };

  if (modal) {
    return (
      <dialog
        ref={setRegion}
        aria-labelledby="cookie-banner-title"
        aria-describedby="cookie-banner-text"
        tabIndex={-1}
        className="cookie-dialog rounded-2xl border border-[#d6c198] bg-[#f5efe3] p-4 text-[#183d2d] shadow-2xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#183d2d] md:p-6"
      >
        {content}
      </dialog>
    );
  }
  return (
    <section
      ref={setRegion}
      aria-labelledby="cookie-banner-title"
      tabIndex={-1}
      className="cookie-banner z-[45] rounded-2xl border border-[#d6c198] bg-[#f5efe3] px-3 py-2.5 text-[#183d2d] md:p-4 shadow-2xl outline-none focus:ring-2 focus:ring-inset focus:ring-[#183d2d]"
    >
      {content}
    </section>
  );
}
