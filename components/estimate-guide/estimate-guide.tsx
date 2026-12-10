"use client";

/**
 * INTERACTIVE-GUIDE for the Estimates editor.
 *
 * The Estimates guide is one definition (lib/guide/registry.ts) run by the
 * shared engine (guide-tour.tsx). This file is only the mount point the
 * Estimates editor imports: Estimates is a protected system, so the editor
 * keeps mounting <EstimateGuide /> and carrying `data-guide` attributes, and
 * nothing in it had to change when the engine learned to run a second guide.
 */

import { ESTIMATES_GUIDE } from "@/lib/guide/registry";
import { GuideTour } from "./guide-tour";

/** `onRunningChange` lets the editor hold its Settings drawer open while the tour runs. */
export function EstimateGuide({ onRunningChange }: { onRunningChange?: (running: boolean) => void } = {}) {
  return <GuideTour guide={ESTIMATES_GUIDE} onRunningChange={onRunningChange} />;
}
