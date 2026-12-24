import { Metadata } from "next";
import Link from "next/link";
import ManageConsent from "@/components/ManageConsent";
import { CountsSwitch } from "@/components/VisitorCounts";
import { CLICK_STORAGE_KEY } from "@/lib/clickstore";
import { CONSENT_MAX_AGE_DAYS, CONSENT_STORAGE_KEY } from "@/lib/consent";
import { COUNTS_OFF_DAYS, COUNTS_OFF_KEY, COUNTS_ON } from "@/lib/counts";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    `How Taitam-D Beauty & Spa uses cookies on taitam-d.com — no Google Ads or Analytics unless you accept, what is set if you do, ${COUNTS_ON ? "the visitor counts that are on by default, " : ""}and how to change your choice.`,
  alternates: { canonical: "/cookies" },
  robots: { index: true, follow: true },
};

// The ad click reference is kept and shared only while the endpoint is set (lib/clickref.ts), so
// everything about it here renders only then.
const CLICK_REF = SITE.googleAds.clickRef;
const LINKING = CLICK_REF.endpoint !== "";

export default function CookiesPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 md:px-8 pb-24 pt-10 md:pt-16">
      <h1 className="text-3xl md:text-4xl font-semibold">Cookie Policy</h1>
      {/*
        25 November 2026: basic Consent Mode (nothing from Google before Accept), Accept and
        Reject, the choice key ttd-consent:v2. This room's own ruling (the legal room closed,
        Q-KWS-118).
        23 December 2026: the ad click reference kept after Accept (Q-KADS-014), key ttd-consent:v3.
        Set the date to the London day it actually goes live if that is not 23 December.
        24 December 2026: analytics_storage granted on Accept, so _ga and _ga_R8SGQ58R5E are set
        and listed again, key ttd-consent:v4. Set the date to the London day it actually goes
        live if that is not 23 December.
        25 December 2026: visitor counts (lib/counts.ts) and their off switch, key ttd-consent:v5.
        The date now comes from lib/site.ts privacyNotice, shared with /privacy.
      */}
      <p className="mt-2 text-sm text-mist">Effective {SITE.privacyNotice.effective} · taitam-d.com</p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-ink/90">
        <section>
          <h2 className="text-lg font-medium text-ink">The short version</h2>
          <p className="mt-2">
            We set <span className="text-gold">no cookies on your device</span> and load no
            Google Ads or Google Analytics unless you accept. If you reject, or do not choose,
            neither of them loads: no tag, no cookie, and nothing sent to them about your visit. (The map on
            our home and contact pages comes from Google Maps whatever you choose, and Google may read or set its own cookies there; our Privacy
            Notice explains what that means.)
          </p>
          {COUNTS_ON && (
            <p className="mt-3">
              Separately, this website sends us simple visitor counts, which are{" "}
              <span className="text-gold">on by default</span> and which{" "}
              <Link href="#visitor-counts" className="underline text-gold hover:text-gold2">
                you can turn off
              </Link>
              . They are not a cookie, carry no ID and never go to Google.
            </p>
          )}
        </section>

        <section>
          <h2 className="text-lg font-medium text-ink">Accept and Reject</h2>
          {/*
            Basic Consent Mode since 2026-11-25 (components/Analytics.tsx). Until then the tag
            loaded on every visit and sent cookieless pings before any answer, and these two
            paragraphs said so. Now nothing is requested from Google before Accept, so the
            "to be complete about it" paragraph about pings reaching Google's servers came out:
            it described something that no longer happens.
          */}
          <p className="mt-2 text-mist">
            {SITE.googleAds.consentLayout === "modal"
              ? "We ask for your choice in a box when you first visit, before you go on. On this page, our Privacy Notice and our Terms, and in browsers that cannot show the box or block this website from reading its storage, it is a banner that you can leave unanswered. "
              : null}
            You can use the website and book the same way after either answer. If you reject, or have
            not chosen yet, this website does not load Google&apos;s tag
            at all. Nothing is requested from Google Ads or Google Analytics, and nothing is stored
            on your device apart from your choice
            {COUNTS_ON ? " and, if you turn visitor counts off, a note that you did. Reject also turns visitor counts off" : ""}.
          </p>
          <p className="mt-3 text-mist">
            If you accept, the website loads Google&apos;s tag for Google Ads and Google
            Analytics. It is set up for measurement only: Google Ads may store the cookies
            below to link a visit to an ad click, so that we can see which of our ads lead to
            WhatsApp enquiries, and Google Analytics uses its own to count visits and to tell new
            visitors from returning ones.{" "}
            <span className="text-ink">
              Google does not use any of this to personalise the adverts you see
            </span>
            .
            {LINKING
              ? ` If you arrived from one of our Google ads, the website also keeps Google’s reference for that ad click in your browser for up to ${CLICK_REF.keepDays} days, so that an enquiry on a later page or visit can still be counted against that ad.`
              : null}{" "}
            Our{" "}
            <Link href="/privacy" className="underline text-gold hover:text-gold2">
              Privacy Notice
            </Link>{" "}
            explains what Google{LINKING ? " and our booking assistant receive" : " receives"} when you accept.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-ink">What we store and when</h2>
          <p className="mt-2 text-mist">
            This is the complete list for this website, checked against what the site actually
            writes — not a typical example.
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm border-collapse">
              <thead>
                <tr className="border-b border-ink/15 text-ink">
                  <th className="py-2 pr-4 font-medium">Name</th>
                  <th className="py-2 pr-4 font-medium">Set when</th>
                  <th className="py-2 pr-4 font-medium">Purpose</th>
                  <th className="py-2 font-medium">Expires</th>
                </tr>
              </thead>
              <tbody className="text-mist align-top">
                {/*
                  Key and lifetime read from lib/consent.ts, so this row cannot drift from the
                  code. The entry stays in local storage until replaced or cleared, but a choice
                  older than the limit is ignored and the banner asks again, so the limit is the
                  honest lifetime. Older keys are deleted on the next visit, except a Reject within
                  its days (next two rows).
                */}
                <tr className="border-b border-ink/10">
                  <td className="py-2 pr-4"><code>{CONSENT_STORAGE_KEY}</code></td>
                  <td className="py-2 pr-4">Accept or Reject</td>
                  <td className="py-2 pr-4">
                    Remembers your choice and when you made it, so we stop asking. Stored in
                    local storage, not a cookie, and this entry is never sent to us or anyone
                    else.
                  </td>
                  <td className="py-2">
                    {CONSENT_MAX_AGE_DAYS} days, then we ask again
                  </td>
                </tr>
                {/* A Reject under an older version's key (ttd-consent:v2 to v4) stays for visitor counts: lib/consent.ts earlierReject. */}
                {COUNTS_ON && (
                  <tr className="border-b border-ink/10">
                    <td className="py-2 pr-4">
                      <code>{CONSENT_STORAGE_KEY.replace(/\d+$/, "")}</code> with a lower number
                    </td>
                    <td className="py-2 pr-4">
                      Only if you chose Reject under an earlier version of our cookie notice
                    </td>
                    <td className="py-2 pr-4">
                      Your earlier choice and when you made it. We ask you again, but we keep it so that
                      visitor counts stay off until you answer. Stored in local storage, not a
                      cookie, and never sent to us or anyone else.
                    </td>
                    <td className="py-2">
                      {CONSENT_MAX_AGE_DAYS} days after you made that choice; then we no longer use it
                      and delete it the next time you open this website. Deleted at once when you
                      answer the new notice or turn visitor counts on
                    </td>
                  </tr>
                )}
                {/* No date in it, so an end date for all: lib/consent.ts UNDATED_UNTIL. Remove this row after it. */}
                {COUNTS_ON && (
                  <tr className="border-b border-ink/10">
                    <td className="py-2 pr-4"><code>ttd-consent</code></td>
                    <td className="py-2 pr-4">
                      Only if you chose Reject on our cookie notice before 26 November 2026
                    </td>
                    <td className="py-2 pr-4">
                      The same as the row above, but without the time: that notice did not store it.
                      Stored in local storage, not a cookie, and never sent to us or anyone else.
                    </td>
                    <td className="py-2">
                      Until 26 May 2027; then we no longer use it and delete it the next time you open
                      this website. Deleted at once when you answer the new notice or turn visitor
                      counts on
                    </td>
                  </tr>
                )}
                {/*
                  Re-measured 2026-11-25 for the basic-mode tag (Accept then granted ad_storage and
                  ad_user_data only; see the 2026-12-24 note above the _ga rows). Both routes, CLAUDE.md rule 2:
                  plain visit → Accept: _gcl_au (cookie, 90 days) + _gcl_ls (local storage);
                  ?gclid=TEST → Accept: _gcl_au + _gcl_aw (cookie, 90 days) + _gcl_ls.
                  Reject, or no answer, with or without gclid: nothing at all.
                  Then _ga and _ga_R8SGQ58R5E no longer appeared (analytics_storage was denied), so their rows
                  were removed. _gcl_au then reproduced on every accepted visit, which is the trigger
                  Q-KWS-013 set for adding it; its reserve wording ended "Does not identify you",
                  changed here (KWEB legal call, 2026-11-25) because an ad-click reference is an
                  online identifier under UK GDPR: we say what it does not contain instead.
                  Re-measured 2026-12-23 (hits blocked): _gcl_au and _gcl_ls on every Accept; from an
                  ad also one cookie by the kind of link: _gcl_aw (gclid), _gcl_ag (gbraid) or
                  _gcl_gb (wbraid), 90 days each. From an ad the tag also calls
                  googleadservices.com/pagead/set_partitioned_cookie, hence the sentence under the
                  table about Google's own domains.
                */}
                <tr className="border-b border-ink/10">
                  <td className="py-2 pr-4"><code>_gcl_au</code></td>
                  <td className="py-2 pr-4">Only if you accept</td>
                  <td className="py-2 pr-4">
                    Google Ads — a random number for this browser, used to measure which of our
                    ads lead to WhatsApp enquiries. It does not contain your name or contact
                    details.
                  </td>
                  <td className="py-2">90 days</td>
                </tr>
                <tr className="border-b border-ink/10">
                  <td className="py-2 pr-4">
                    <code>_gcl_aw</code>, <code>_gcl_ag</code> or <code>_gcl_gb</code>
                  </td>
                  <td className="py-2 pr-4">
                    Only if you accept — and only when you arrived from a Google ad
                  </td>
                  <td className="py-2 pr-4">
                    Google Ads — records which ad click brought you here, so that an enquiry
                    can be counted against that ad. Which of the three is set depends on the link
                    Google used. It does not contain your name or contact details.
                  </td>
                  <td className="py-2">90 days</td>
                </tr>
                <tr className="border-b border-ink/10">
                  <td className="py-2 pr-4"><code>_gcl_gs</code></td>
                  <td className="py-2 pr-4">
                    Only if you accept — and only when you arrived from a Google ad
                  </td>
                  <td className="py-2 pr-4">
                    Google Ads — records that you arrived from a Google ad and which kind of
                    ad, used with the cookie above to count an enquiry. It does not contain
                    your name or contact details.
                  </td>
                  <td className="py-2">90 days</td>
                </tr>
                <tr className="border-b border-ink/10">
                  <td className="py-2 pr-4"><code>_gcl_ls</code></td>
                  <td className="py-2 pr-4">Only if you accept</td>
                  <td className="py-2 pr-4">
                    Google Ads — a copy of the same Google Ads information as the cookies
                    above, kept in local storage (not a cookie) so it survives if a cookie is
                    cleared. It does not contain your name or contact details.
                  </td>
                  <td className="py-2">90 days</td>
                </tr>
                {/*
                  2026-12-24: Accept now grants analytics_storage (lib/consent.ts), so the two Google
                  Analytics rows are back (the 2026-11-25 note above says why they had been removed).
                  Measured 2026-12-24 on this build (hits blocked), plain visit, ?gclid= and ?wbraid=: both
                  400 days, host-only; Reject deletes both. A full ad link (gad_source, gad_campaignid and a click
                  id) also sets _gcl_gs, 90 days: that row is new, and test links must carry gad_source. Google Analytics holds events for about five
                  seconds, so one collected just before Reject still leaves after it: "Changing your mind" says so.
                */}
                <tr className="border-b border-ink/10">
                  <td className="py-2 pr-4"><code>_ga</code></td>
                  <td className="py-2 pr-4">Only if you accept</td>
                  <td className="py-2 pr-4">
                    Google Analytics — a random number for this browser, used to tell new visitors
                    from returning ones and to count visits. It does not contain your name or
                    contact details.
                  </td>
                  <td className="py-2">400 days</td>
                </tr>
                <tr className={LINKING || COUNTS_ON ? "border-b border-ink/10" : undefined}>
                  <td className="py-2 pr-4"><code>_ga_R8SGQ58R5E</code></td>
                  <td className="py-2 pr-4">Only if you accept</td>
                  <td className="py-2 pr-4">
                    Google Analytics — keeps track of the current visit, such as when it began and
                    how many pages were viewed. It does not contain your name or contact details.
                  </td>
                  <td className="py-2">400 days</td>
                </tr>
                {/* Ours, not Google's: name from lib/clickstore.ts, days from lib/site.ts. */}
                {LINKING && (
                  <tr className={COUNTS_ON ? "border-b border-ink/10" : undefined}>
                    <td className="py-2 pr-4"><code>{CLICK_STORAGE_KEY}</code></td>
                    <td className="py-2 pr-4">
                      Only if you accept — and only when you arrived from a Google ad
                    </td>
                    <td className="py-2 pr-4">
                      Google&apos;s reference for that ad click and when you arrived, so that a
                      WhatsApp enquiry on a later page or visit can still be counted against that
                      ad. Stored in local storage, not a cookie. Shared with our booking assistant
                      when you press a WhatsApp button. It does not contain your name or contact
                      details. A newer ad click replaces it.
                    </td>
                    <td className="py-2">
                      {CLICK_REF.keepDays} days after you arrived from the ad (or reloaded that page, if
                      you did so before accepting); then we no longer
                      use it and delete it the next time you open this website. Opening the
                      same ad link again after that counts as arriving from the ad again
                    </td>
                  </tr>
                )}
                {/* The visitor's own off switch: name and days from lib/counts.ts. Counting itself stores nothing. */}
                {COUNTS_ON && (
                  <tr>
                    <td className="py-2 pr-4"><code>{COUNTS_OFF_KEY}</code></td>
                    <td className="py-2 pr-4">Only if you turn off visitor counts</td>
                    <td className="py-2 pr-4">
                      Remembers that you turned them off, and when. Stored in local storage, not a
                      cookie, and never sent to us or anyone else.
                    </td>
                    <td className="py-2">
                      {COUNTS_OFF_DAYS} days, then counting is on again unless you turn it off again.
                      Deleted at once if you turn visitor counts back on
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {/*
            This paragraph deliberately says nothing about which cookies the
            Academy sets. An earlier version claimed it set none, which was
            false; the version after that listed what it did set, which was
            true for about half a day. The Academy is a system we do not
            control, so any inventory we write here goes stale without anyone
            telling us — and it goes stale inside a legal page.

            So it links to their policy instead. Adding "the Academy sets no
            analytics cookies" back, however true it looks on the day, puts the
            time bomb back. If someone asks for that detail, it belongs on
            their page, not ours.
          */}
          {/*
            "Both analytics cookies" became "The Google cookies above" on 2026-11-25: the Ads tag
            is now configured directly, and with cookie_domain "none" too (components/Analytics.tsx),
            so every Google cookie in the table is host-only, not just the two analytics ones.
          */}
          <p className="mt-3 text-mist">
            The Google cookies above are set for <span className="text-ink">this
            website only</span>. They are <span className="text-ink">not shared
            with our Academy site</span> at academy.taitam-d.com — that is a
            separate site, and whatever it stores on your device is covered by{" "}
            {/* Built from SITE.academy rather than typed out, because this was the
                one Academy link on the site that a domain change would leave behind.
                The other nine all read the central value; this one did not, and the
                handoff had been claiming for days that changing one value covered
                every link. Rendered output is byte-identical, so the wording Legal
                signed off on is untouched. */}
            <a
              href={`${SITE.academy}en/policies/cookie-policy`}
              target="_blank"
              rel="noreferrer"
              className="underline text-gold hover:text-gold2"
            >
              its own cookie policy
            </a>
            . If you accept, Google may also set cookies on its own domains, which this website
            cannot read or delete. If we ever add anything to this list, we will update this table
            before it goes live.
          </p>
        </section>

        {COUNTS_ON && (
          <section id="visitor-counts" className="scroll-mt-28">
            <h2 className="text-lg font-medium text-ink">Visitor counts</h2>
            {/* First, so it is in view above the cookie bar when the notice's link leads here on a phone. */}
            <CountsSwitch
              className="mt-1 text-sm text-ink"
              buttonClassName="mt-1 inline-flex min-h-[44px] items-center rounded-full border border-gold/40 bg-bg0 text-ink text-sm px-5 py-2 hover:border-gold transition"
            />
            <p className="mt-3 text-mist">
              This website counts how it is used, so that we can see what works and fix what does
              not. This is <span className="text-ink">on by default</span>. A script on the page reads
              a few things from your browser and sends them to us: which page you opened, whether your
              screen is phone-sized or larger, whether you came from a search engine, a social network
              or another website, which kind of button you pressed (WhatsApp, phone, Treatwell or map),
              whether the page was slow or failed, and whether our cookie notice was shown and
              accepted.
            </p>
            <p className="mt-3 text-mist">
              We keep only daily totals for the shop, with no ID and no record of each visitor, and use
              them only to improve this website, not for advertising. Counting stores nothing on your
              device. It stops if you choose Reject (an earlier Reject counts too, until you answer the new notice or turn counts on), if your browser sends the Global Privacy Control
              signal, or if you turn it off here. Our{" "}
              <Link href="/privacy#visitor-counts" className="underline text-gold hover:text-gold2">
                Privacy Notice
              </Link>{" "}
              has the full details.
            </p>
          </section>
        )}

        <section>
          <h2 className="text-lg font-medium text-ink">Who else sees this data</h2>
          <p className="mt-2 text-mist">
            If you accept, measurement data is shared with Google LLC (Google Ads and
            Google Analytics).
            {LINKING ? (
              <>
                {" "}If you came from one of our Google ads and accepted, pressing a WhatsApp button,
                on that visit or a later one within {CLICK_REF.keepDays} days, also sends a short code,
                Google&apos;s reference for your ad click and details of that press to our booking
                assistant, which Gumon Technology runs for us; our{" "}
                <Link href="/privacy" className="underline text-gold hover:text-gold2">
                  Privacy Notice
                </Link>{" "}
                lists them and explains how long they are kept.
              </>
            ) : null}
            {COUNTS_ON
              ? " Visitor counts go to a receiving system that Gumon Technology runs for us, not to Google."
              : null}{" "}
            We do not sell your data. We do not use analytics to identify you personally.
          </p>
          <p className="mt-3 text-mist">
            Google processes this outside the UK, including in the United States.
            That transfer relies on the UK Extension to the EU–US Data Privacy
            Framework, which Google LLC is certified under.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-ink">Changing your mind</h2>
          <p className="mt-2 text-mist">
            You can change your choice at any time with the button below or the Cookie
            settings link at the bottom of every page. If you change to Reject, this website
            stops Google&apos;s tag and deletes the Google cookies listed above
            {LINKING ? " and the ad click reference" : ""} from this website. Something you did on the page just
            before that, such as scrolling, may still reach Google a few seconds later.
            {COUNTS_ON ? " Reject also turns off visitor counts, which have their own switch above." : null} You can also clear this site&apos;s data in your browser settings.
          </p>
          <ManageConsent />
        </section>

        <section>
          <h2 className="text-lg font-medium text-ink">Questions</h2>
          <p className="mt-2 text-mist">
            Email us at info@taitam-d.com and we&apos;ll be happy to help.
          </p>
        </section>
      </div>
    </main>
  );
}
