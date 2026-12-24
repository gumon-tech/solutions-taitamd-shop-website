"use client";

import { useEffect } from "react";

/**
 * framer-motion writes the start of each entrance (invisible, shifted) into the served HTML. app/globals.css shows those
 * parts, [data-reveal], until the app runs, so a page whose scripts fail hides nothing. This is the only owner of "js"
 * on <html>, which says that it runs. What is on the screen at that moment has been seen already and stays.
 */
export default function RevealStart() {
  useEffect(() => {
    for (const el of document.querySelectorAll("[data-reveal]")) if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in");
    document.documentElement.classList.add("js");
  }, []);
  return null;
}
