// Lets a "Cookie settings" control (footer, /privacy, /cookies) reopen the cookie banner in place,
// without a reload, and tells the rest of the page whether a banner is running at all: it may have
// crashed. A click made before the banner has mounted is kept and served when it does.
// Copied from the Sri Siam site (solution-sst-website lib/consent-open.ts).
type Open = (opener: HTMLElement | null) => void;

let handler: Open | null = null;
let pending: { opener: HTMLElement | null } | null = null;
let wanted: (() => void) | null = null;
const waiting = new Set<() => void>();

export function openCookieSettings(opener: HTMLElement | null): void {
  if (handler) handler(opener);
  else {
    pending = { opener };
    wanted?.();
  }
}

/** The banner registers here; a request made before that is delivered now. Returns the unregister function. */
export function onOpenCookieSettings(fn: Open): () => void {
  handler = fn;
  if (pending) {
    const p = pending;
    pending = null;
    fn(p.opener);
  }
  for (const go of [...waiting]) go();
  return () => {
    if (handler === fn) handler = null;
  };
}

/** What can start the banner again registers here (components/BannerBoundary.tsx): called when the banner is asked for and none is running. Returns the unregister function. */
export function onBannerWanted(fn: () => void): () => void {
  wanted = fn;
  return () => {
    if (wanted === fn) wanted = null;
  };
}

/** A banner is on the page, open or not, so a choice can be made and taken back. */
export function bannerRuns(): boolean {
  return handler !== null;
}

/** Calls fn when a banner runs: now, or each time one starts. For what needs consent. Returns the unregister function. */
export function whenBannerRuns(fn: () => void): () => void {
  waiting.add(fn);
  if (bannerRuns()) fn();
  return () => {
    waiting.delete(fn);
  };
}
