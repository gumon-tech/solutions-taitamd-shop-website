import { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import CookieSettingsButton from "@/components/CookieSettingsButton";
import { CountsSwitch } from "@/components/VisitorCounts";
import { CLICK_STORAGE_KEY } from "@/lib/clickstore";
import { COUNTS_OFF_DAYS, COUNTS_OFF_KEY, COUNTS_ON } from "@/lib/counts";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description:
    `How Taitam-D Beauty & Spa handles your personal data — what we hold, news and offers by email and WhatsApp, how we use contact details for advertising, the Google Ads measurement this website uses only if you accept, ${COUNTS_ON ? "the visitor counts that are on by default, " : ""}and how to opt out.`,
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

// Wording ruled by Legal (solution-taitamd-legal 00_Docs/59-…, §1). Two values are
// pulled from lib/site.ts instead of being typed out here: the registered name and
// number, and the registered office. Legal's draft put the shop's trading address
// (72-74) next to the company name; site.ts records — with a comment explaining why
// — that the registered office is 72 only. The controller line is a legal
// identifier, so it uses the registered office, and Legal was told.
// The ad click code, the click reference kept in the browser, the POST to the booking assistant and the upload to Google exist only while
// lib/site.ts googleAds.clickRef.endpoint is set (lib/clickref.ts), so the paragraphs that describe
// them render only then: this notice is never ahead of the code.
const CLICK_REF = SITE.googleAds.clickRef;
const LINKING = CLICK_REF.endpoint !== "";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 md:px-8 pb-24 pt-10 md:pt-16">
      <h1 className="text-3xl md:text-4xl font-semibold">Privacy notice</h1>
      {/*
        Effective is the London date this page actually went live, not the date it
        was drafted and not a date chosen in advance — Legal's rule in 58-, so that
        the register they keep and the page a visitor sees can never disagree.
      */}
      {/*
        1.1: Google Ads measurement in basic consent mode, the [web-AD] tag, and the section on
        linking a booking to an ad; the website lead-form section removed (the form went with
        Q-MKT-078). This room's own legal ruling, 2026-11-25 (the legal room closed, Q-KWS-118).
      */}
      {/* 1.2: adds "News and offers by email and WhatsApp" (Q-KMKT-010), same London day as 1.1. */}
      {/*
        1.3: after Accept the browser keeps the ad click reference, so a later visit carries the same
        code (Q-KADS-014); the last-resort deletion is counted from the WhatsApp press, which is how
        the booking assistant counts it. This room's own ruling, 2026-12-23. Set the date to the
        London day it actually goes live if that is not 23 December.
      */}
      {/*
        1.4: after Accept, Google Analytics also recognises the browser on a later visit
        (analytics_storage granted, banner v4). This room's own ruling, 2026-12-24. Set the date to
        the London day it actually goes live if that is not 23 December.
        1.5: the booking system's security logs are kept for up to 13 months, backup copies included.
        1.6: visitor counts, on by default under the statistics exception (PECR Schedule A1, para. 5;
        lib/counts.ts), with their off switch. The facts about the receiving system (24 months, the IP
        address in memory only) are that system's own. Version and date: lib/site.ts privacyNotice.
      */}
      <p className="mt-2 text-sm text-mist">
        Version {SITE.privacyNotice.version} · Effective {SITE.privacyNotice.effective} · taitam-d.com
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-ink/90">
        <section>
          <h2 className="text-lg font-medium text-ink">Who we are</h2>
          <p className="mt-2 text-mist">
            Taitam-D Beauty &amp; Spa is run by {SITE.legalName} (company number{" "}
            {SITE.companyNumber}), {SITE.registeredOffice}. We are the data
            controller for the personal data described here. Questions and
            requests: {SITE.email}.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-ink">What we hold about you</h2>
          <p className="mt-2 text-mist">
            If you have booked or visited us, we hold your name, contact details,
            appointment history and the treatment and consultation records you
            gave us for your safety. Treatment records are kept separately and are{" "}
            <span className="text-ink">never used for marketing</span>.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-ink">
            How we use your contact details for advertising
          </h2>
          <p className="mt-2 text-mist">
            We use your email address or phone number to show our own offers to
            you on Google services (Google &ldquo;Customer Match&rdquo;). Before
            anything leaves us it is hashed, so Google receives a scrambled
            version that it can only match against its own accounts — it cannot
            read your address or number from it. We do this on the basis of our
            legitimate interest in keeping in touch with people who have visited
            us, or on the basis of the consent you gave us at the salon. We do not
            use treatment records for this.
          </p>
        </section>

        {/*
          1.2, 2026-11-25 (Q-KMKT-010, booking-page box removed by Q-KMKT-012): soft opt-in for news and offers. Same facts as app/terms
          (#marketing) and the notice on /book/ (components/BookChatButtons.tsx): change all three
          together. Basis: PECR reg. 22(3) (existing customers, similar services, a simple way to
          refuse when details are collected and in every message) and UK GDPR art. 6(1)(f);
          art. 21(2)-(3) gives an unconditional right to object to direct marketing.
        */}
        <section id="marketing">
          <h2 className="text-lg font-medium text-ink">News and offers by email and WhatsApp</h2>
          <p className="mt-2 text-mist">
            If you book or visit us, we may send you occasional news and offers about similar
            treatments from {SITE.name} by email and WhatsApp. We do this on the basis of our
            legitimate interest in keeping in touch with our customers, as the law allows for
            people who have already used our services. You can opt out at any time: reply STOP
            to any WhatsApp message, including the confirmation we send when you book, or use the
            unsubscribe link in any email.{" "}
            <span className="text-ink">
              Opting out stops all marketing messages on every channel
            </span>
            , and costs you nothing. We still send messages about your bookings.{" "}
            <span className="text-ink">
              You have the right to object to direct marketing at any time
            </span>
            , and we will stop as soon as you tell us, by any of these routes or by email to{" "}
            {SITE.email}. We do not use
            treatment records for this. See our{" "}
            <Link href="/terms#marketing" className="underline text-gold hover:text-gold2">
              Terms
            </Link>
            .
          </p>
        </section>

        {/*
          Replaces "When you contact us through this website", which described a name-and-number
          form that hashed its fields to Google. The form was removed with Q-MKT-078, so the
          section described something no visitor could do, and its "we may tell Google, in the
          same hashed form, when an enquiry becomes a booking" would now contradict the upload
          below, which sends Google the click reference only.

          Written to the code, 2026-11-25: components/Analytics.tsx (basic Consent Mode: nothing
          from Google before Accept; ad_personalization is never granted), AdSource.tsx
          ([web-AD], module memory only), lib/clickref.ts (the code and the POST) and, since
          2026-12-23, lib/clickstore.ts (the click reference kept after Accept). Since 2026-12-24
          Accept also grants analytics_storage (lib/consent.ts). Change the code and this section
          in the same commit.
        */}
        <section>
          <h2 className="text-lg font-medium text-ink">This website and Google Ads</h2>
          <p className="mt-2 text-mist">
            When you first visit this website, we ask whether you accept Google measurement
            {SITE.googleAds.consentLayout === "modal"
              ? ", in a box that waits for your answer before you go on. On this page, our Cookie Policy and our Terms, and in browsers that cannot show the box or block this website from reading its storage, we ask in a banner that you can leave unanswered"
              : ""}
            . Accept and Reject are equally easy, and you can use the website and book the same
            way after either.{" "}
            <span className="text-ink">
              If you reject, or do not choose, this website loads nothing from Google Ads or
              Google Analytics
            </span>{" "}
            and sets no Google Ads or Analytics cookies. It keeps a record of your choice in
            your browser, so that we do not ask again on every page.
            {COUNTS_ON ? " Visitor counts are separate from Google and are described below. " : " "}
            The map on our home and
            contact pages is shown by Google Maps whatever you choose: when it loads, Google
            receives your IP address and browser details, and may read or set its own cookies,
            under its own privacy policy. We do not use the map for measurement.
          </p>
          <p className="mt-2 text-mist">
            If you accept, this website loads Google&rsquo;s tag for Google Ads and Google
            Analytics. Google may store the cookies listed in our{" "}
            <Link href="/cookies" className="underline text-gold hover:text-gold2">
              Cookie Policy
            </Link>{" "}
            on your device, and receives your IP address and details of your visit: the pages
            you view and whether you scroll to the end, your browser and device, and each press of one of our WhatsApp, phone or
            share buttons, with the message the button types for you but not anything you add. We use this to count visits and to
            learn which of our Google ads lead to WhatsApp enquiries. Google Analytics
            also recognises your browser on a later visit, so that we can tell new visitors from
            returning ones and see which pages people read before they message us. The tag is set up so that
            Google does not use it to personalise the adverts you see. Google may also set cookies
            on its own domains, which this website cannot read or delete. Google handles this under
            its own privacy policy and may process it outside the UK, including in the United
            States.
          </p>
          <p className="mt-2 text-mist">
            The booking buttons open WhatsApp with a short message already typed. Each message
            ends with a code, such as [web-T], that tells us which part of the website you used.
            If you reached this website from one of our Google ads, the code is [web-AD]
            instead, wherever you press, except for job applications. The website works this
            out from the web address you arrived on and keeps it only while the page is open in
            your browser: it is not stored on your device or sent to us or anyone else, so it
            does not depend on your cookie choice. Your message does not reach us until you
            press send in WhatsApp.
            {LINKING &&
              ` If you accepted, the code can be slightly longer, also on a later visit within ${CLICK_REF.keepDays} days of the ad. That longer code relies on a reference kept in your browser, as described below.`}
          </p>
          <p className="mt-2 text-mist">
            We use Google&rsquo;s tag only with your consent, which you give by pressing Accept.
            You can change your mind at any time with Cookie settings, here or at the bottom of
            every page. If you change to Reject, this website stops Google&rsquo;s tag and
            deletes the Google cookies it set on this website
            {LINKING ? ", and the ad click reference described below" : ""}
            {COUNTS_ON ? ". It also stops the visitor counts described below" : ""}. Something you did on the page just before
            that, such as scrolling, may still reach Google a few seconds later. Google&rsquo;s own controls for
            your account are at myadcenter.google.com.
          </p>
          <CookieSettingsButton className="mt-3 rounded-full border border-gold/40 text-gold text-sm px-5 py-2 hover:border-gold hover:text-gold2 transition">
            Cookie settings
          </CookieSettingsButton>
        </section>

        {LINKING && (
          <section>
            <h2 className="text-lg font-medium text-ink">
              Linking a booking to one of our ads (only if you accepted)
            </h2>
            <p className="mt-2 text-mist">
              If you came to this website from one of our Google ads and pressed Accept, the
              code at the end of your WhatsApp message is slightly longer, such as
              [web-AD-K7M2Q9XP]. The website works it out from Google&rsquo;s reference for
              your ad click, which was in the web address when you arrived from the ad. When you press a
              WhatsApp button, the same code goes to Google with the measurement of that press,
              as its reference.
            </p>
            <p className="mt-2 text-mist">
              At the same time, the website sends these to our booking assistant, which Gumon
              Technology runs for us: that code, Google&rsquo;s reference for your ad click and its
              type, which button you pressed, when you arrived from the ad, which shop website you
              were on, which version of the cookie banner you accepted, and that you consented to
              Google&rsquo;s measurement but not to personalised adverts.{" "}
              <span className="text-ink">
                It does not send your name, your phone number or your message.
              </span>{" "}
              As with any request over the internet, our booking assistant also receives your
              IP address and details of your browser. These are kept in its security logs, including
              backup copies, for up to {CLICK_REF.serverLogMonths} months and are not stored with the click reference.
            </p>
            <p className="mt-2 text-mist">
              So that this still works if you open another page or come back later, the website
              keeps Google&rsquo;s reference for your ad click, its type and the time you arrived
              from the ad in your browser&rsquo;s local storage, under the name{" "}
              <code>{CLICK_STORAGE_KEY}</code>. It is used for up to {CLICK_REF.keepDays} days
              after you arrived from the ad, and deleted the next time you open this website after
              that. The days count from when you opened the page from the ad or, if you reloaded it before
              accepting, from that reload. Opening the same ad link again once it is deleted counts as
              arriving from the ad again. If you return within that time, by any route, your messages carry the same
              code and pressing a WhatsApp button sends the same details. If you arrive from a
              newer ad click, it replaces the older one. If you change to Reject, it is deleted at
              once.
            </p>
            <p className="mt-2 text-mist">
              When your message reaches us, the code links that ad click to your conversation
              with us. If you go on to book or visit us, we tell Google Ads that the ad click led
              to a booking or a paid visit, with its date and, for a paid visit, the amount you
              paid. We send Google the click reference only.{" "}
              <span className="text-ink">
                We never send Google your name, your phone number, your messages, the treatment
                you chose or anything about your health.
              </span>
            </p>
            <p className="mt-2 text-mist">
              If nobody messages us with the code, our booking assistant deletes the click
              reference after{" "}
              {CLICK_REF.unclaimedDays} days. Otherwise it is deleted within {CLICK_REF.maxDays}{" "}
              days after you press the WhatsApp button. The short code, which button you pressed and
              the date stay with your conversation with us. We do all of this only with your consent, which
              you give by pressing Accept.
            </p>
            <p className="mt-2 text-mist">
              If you change to Reject with Cookie settings, the website deletes the click
              reference from your browser and drops the code at once, your messages end with their
              usual code again ([web-AD] if this visit came from an ad), and nothing more is sent.
              To have a click
              reference we already hold deleted, or to stop a booking being reported to Google,
              message us on WhatsApp or email {SITE.email}. You can also delete the code from the
              WhatsApp message before you send it; your booking is not affected.
            </p>
          </section>
        )}

        {/*
          Written to the code: lib/counts.ts (what is read and sent, and when it stops) and
          components/VisitorCounts.tsx (the switch). Change them and this section, /cookies and the
          banner together. Do not add a reader or a use here without checking that the statistics
          exception still covers it.
        */}
        {COUNTS_ON && (
          <section id="visitor-counts" className="scroll-mt-28">
            <h2 className="text-lg font-medium text-ink">Visitor counts</h2>
            <p className="mt-2 text-mist">
              This website counts how it is used, so that we can see what works and fix what does
              not. This is <span className="text-ink">on by default</span>, once our cookie notice has
              told you about it. A script on the page reads the following from your browser and sends
              it to us:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-mist">
              <li>the page you opened, without anything that follows it in the web address;</li>
              <li>whether your screen is phone-sized or larger;</li>
              <li>
                when you arrive, whether you came from a search engine, a social network or another
                website. The script looks at the name of the website you came from, but sends us only
                which of the three it was;
              </li>
              <li>
                when you press a WhatsApp, phone, Treatwell or map button, which of the four it was and
                on which page;
              </li>
              <li>whether a page was slow to appear (over 4 seconds), was not found or had an error;</li>
              <li>that our cookie notice was shown, and that it was accepted. We do not count rejections.</li>
            </ul>
            <p className="mt-2 text-mist">
              We keep these as daily totals for this shop, such as how many times a page was opened on
              a day. <span className="text-ink">There is no ID and no record of each visitor</span>, so
              the totals do not tell us who visited or whether two page views came from the same
              person. We use them only to improve this website, not for advertising, and they do not
              include anything about an ad you may have come from. We keep the totals for{" "}
              {SITE.visitorCounts.keepMonths} months.
            </p>
            <p className="mt-2 text-mist">
              Gumon Technology runs the receiving system for us. As with any request over the internet,
              it also receives your IP address and details of your browser. It uses your IP address
              briefly, in its memory, to stop abuse, and does not store it with the counts. Separately,
              the server&rsquo;s security logs keep IP addresses and browser details, including backup
              copies, for up to {CLICK_REF.serverLogMonths} months; they do not hold the page you
              opened or the button you pressed.
            </p>
            <p className="mt-2 text-mist">
              UK law allows a website to collect statistics like these without asking first, if they
              are only used to improve it and you are told and can object. For your IP address, we rely
              on our legitimate interest in running a website that works and is protected from abuse.{" "}
              <span className="text-ink">You can object at any time</span>: turn visitor counts off
              here or at the bottom of every page, or choose Reject in Cookie settings. If your browser
              sends the Global Privacy Control signal, we treat that as an objection too and count
              nothing.
            </p>
            <p className="mt-2 text-mist">
              Counting stores nothing on your device. If you turn it off, your browser keeps one entry
              in its local storage, <code>{COUNTS_OFF_KEY}</code>, with the time you did so. We honour it
              for {COUNTS_OFF_DAYS} days, even if you press Accept later; after that, counting is on
              again unless you turn it off again. The switch works for this browser only.
            </p>
            <p className="mt-2 text-mist">
              If you chose Reject under an earlier version of our cookie notice, we ask you again, but we
              count nothing until you press Accept or turn visitor counts on yourself. For that, your
              earlier choice stays in your browser&rsquo;s local storage until you answer. We use it for up
              to {COUNTS_OFF_DAYS} days after you made it, or until 26 May 2027 if our notice did not yet
              store when you chose (before 26 November 2026), and then delete it the next time you open
              this website.
            </p>
            <CountsSwitch
              className="mt-4 rounded-2xl border border-ink/10 p-5 text-sm text-ink"
              buttonClassName="mt-3 inline-flex min-h-[44px] items-center rounded-full border border-gold/40 bg-bg0 text-ink text-sm px-5 py-2 hover:border-gold transition"
            />
          </section>
        )}

        <section>
          <h2 className="text-lg font-medium text-ink">Your choices</h2>
          <p className="mt-2 text-mist">
            Email {SITE.email} with &ldquo;stop advertising&rdquo; and we will
            remove you from our advertising audiences — usually within a few days,
            and in any case within one month. This does not affect your bookings or
            your treatment records. You can also ask what we hold about you, ask us
            to correct it, or ask us to delete it where the law allows. We reply
            within one month.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-ink">Who else sees your data</h2>
          <p className="mt-2 text-mist">
            Google LLC processes the hashed data on our behalf, outside the UK
            including in the United States, under the UK Extension to the EU–US
            Data Privacy Framework. Our booking and messaging tools process your
            contact details to run your appointment.
            {COUNTS_ON ? " Gumon Technology runs the system that receives our visitor counts." : null}{" "}
            <span className="text-ink">We do not sell your data.</span>
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-ink">How long we keep it</h2>
          {/*
            The first draft of this section said "3 years after your last visit".
            The shop office then measured the customer file: 5,501 records created
            in 2018 or earlier are still there, 2,740 of them people who came once
            and never returned, and 155 date back to 2014. Treatwell Connect does
            not delete inactive records and the shop has never deleted any by hand
            (shop-office 81ce763, Q-LAW-047 ack). A person who came once in 2016
            would have had to disappear in 2019 for the sentence to be true.

            So the number came out and this says what is actually the case. A
            softer draft — "we review our records periodically and remove what we
            no longer need" — was cut for the same reason: that review does not
            happen either, and a pleasant sentence that is not true is the same
            defect as a precise one that is not true.

            The years can come back when a real lawyer sets the period and a
            deletion mechanism exists — both, not either.

            "yet" was in this sentence for about an hour. The owner then gave a
            standing instruction that customer data is never to be deleted, which
            turns "yet" into a hint at something that is not going to happen — the
            same soft promise as the review sentence above. Legal ruled it out and
            kept the version at 1.0: a word removed to match what is true is not a
            change of substance a reader could have relied on.
          */}
          <p className="mt-2 text-mist">
            Contact details and appointment history: we keep these while you remain
            on our customer records.{" "}
            <span className="text-ink">
              We do not delete inactive records automatically
            </span>
            , so the surest way to have your details removed is to ask us — see
            &ldquo;Your choices&rdquo;. Treatment records: as required by our
            insurer and professional bodies — ask us for the current period.
            Advertising audiences: built from our customer list; you are removed
            when you ask — usually within a few days, and in any case within one
            month.
            {COUNTS_ON ? ` Visitor counts: daily totals, kept for ${SITE.visitorCounts.keepMonths} months.` : null}
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-ink">If you apply for a job</h2>
          {/*
            Added 2026-10-20, the day applications opened on /careers/. Until then this
            notice described clients only, and an applicant is neither a client nor an
            employee: they have no relationship with the shop and nothing here told them
            what happens to what they send.

            Every figure below is somebody's decision, not a drafting choice. Twelve months
            and the access list are KWS's ruling in Q-KWEB-016; the employment-plus-two-years
            period is the Home Office's own wording, checked against their guide of 1 October
            2026; asking for documents only after a conditional offer is this room's ruling
            L-2, which follows ICO's line that you verify successful candidates where you can.

            One thing this page states that has not yet been observed: the deletion runs on a
            schedule and has never actually removed a record, because no record is old enough
            (KBOT, 2026-10-20). That is different from the customer-records case above, where
            the mechanism did not exist at all and the sentence had to come out. Here it
            exists and is running. If it turns out not to fire when the first record matures,
            this paragraph is wrong and comes out the same day.
          */}
          <p className="mt-2 text-mist">
            Applications happen in WhatsApp, with the shop&rsquo;s assistant. We ask which
            role interests you, what qualifications you hold, when you can work, and whether
            you have the right to work in the UK.{" "}
            <span className="text-ink">
              We do not ask for your passport or right-to-work documents in a chat
            </span>
            , and if you send them anyway they are discarded unread. Those are requested only
            if we offer you the role.
          </p>
          <p className="mt-2 text-mist">
            Your application is seen by the owner and by our management and technical team —
            four people at present. It is held so we can consider you and reply to you, and
            is deleted twelve months after we tell you our decision, or twelve months after
            your start date if you join us. If you join us, copies of your right-to-work
            documents are kept for as long as you work here and for two years afterwards, as
            the Home Office requires, and are then destroyed. We do not use anything you send
            us when applying for advertising.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-ink">Cookies</h2>
          <p className="mt-2 text-mist">
            What this website stores on your device, and how to change your
            choice, is covered separately in our{" "}
            <Link href="/cookies" className="underline text-gold hover:text-gold2">
              Cookie Policy
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-ink">Complaints</h2>
          <p className="mt-2 text-mist">
            You can complain to the Information Commissioner&apos;s Office
            (ico.org.uk) if you are unhappy with how we handle your data.
          </p>
        </section>

        <section>
          <p className="text-mist">
            We will show a new version and date here whenever this notice changes.
          </p>
        </section>
      </div>
    </main>
  );
}
