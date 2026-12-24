"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { COUNTS_ON, countPage, countsOff, onCountsChange, setCounts, type CountsOff } from "@/lib/counts";

/** Counts each page the visit reaches. Whether anything may be sent is decided in lib/counts.ts, every time. */
export default function VisitorCounts() {
  const pathname = usePathname();
  useEffect(() => countPage(pathname), [pathname]);
  return null;
}

const OFF_TEXT: Record<NonNullable<CountsOff>, string> = {
  switch: "off. You turned them off in this browser.",
  unsaved: "off until you reload or close this page. Your browser did not save this choice.",
  earlier: "off, because you chose Reject under another version of our cookie notice.",
  reject: "off, because you chose Reject in Cookie settings.",
  signal: "off, because your browser sends the Global Privacy Control signal.",
  storage: "off, because your browser blocks this website\u2019s storage.",
};

/**
 * The visitor's own switch (footer of every page, /cookies and /privacy), with the state now and, when
 * it is off for another reason, that reason instead of a button that could not change it.
 */
export function CountsSwitch({ className, buttonClassName }: { className?: string; buttonClassName?: string }) {
  // undefined until the browser has been asked, so the page never shows a state it does not know.
  const [off, setOff] = useState<CountsOff | undefined>(undefined);
  const id = useId();
  useEffect(() => {
    const refresh = () => setOff(countsOff());
    refresh();
    return onCountsChange(refresh);
  }, []);

  if (!COUNTS_ON) return null;
  const mine = off === "switch" || off === "unsaved" || off === "earlier";
  return (
    <div className={className} data-counts-switch="">
      <p id={id} aria-live="polite">
        Visitor counts{off === undefined ? "" : `: ${off === null ? "on." : OFF_TEXT[off]}`}
      </p>
      {(!off || mine) && (
        <button type="button" aria-describedby={id} className={buttonClassName} onClick={() => setCounts(mine)}>
          {mine ? "Turn on visitor counts" : "Turn off visitor counts"}
        </button>
      )}
    </div>
  );
}
