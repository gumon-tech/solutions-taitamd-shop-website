"use client";

import { Component, type ReactNode } from "react";

/**
 * Around the visitor counts in app/layout.tsx: if they throw, nothing is counted and the page stays.
 * Not BannerBoundary: only one of those can hear "Cookie settings" (lib/consent-open.ts), and that is the banner's.
 */
export default class CountsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
