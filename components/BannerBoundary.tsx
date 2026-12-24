"use client";

import { Component, type ReactNode } from "react";
import { onBannerWanted } from "@/lib/consent-open";

/**
 * Around the cookie banner and its tags (components/Analytics.tsx) in app/layout.tsx: if they throw, they
 * leave the page and everything else stays. No banner is never a yes: Analytics stops its tags as it
 * goes, and lib/clickref.ts uses no ad click while no banner runs. "Cookie settings" starts it again.
 */
export default class BannerBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  private off?: () => void;

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidMount() {
    this.off = onBannerWanted(() => this.setState({ failed: false }));
  }

  componentWillUnmount() {
    this.off?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
