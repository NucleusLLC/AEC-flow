"use client";

import { useEffect, useState } from "react";

/** Id of the shell top bar's slot for the Shuffle-background button. */
export const BACKDROP_TOPBAR_SLOT_ID = "backdrop-shuffle-slot";

/**
 * Set by the top bar on its slots once it is live in the browser. Only a slot
 * carrying it is used: the top bar is server-rendered behind a Suspense
 * boundary, and portalling into markup React has not adopted yet is a
 * hydration mismatch. Same contract as the INTERACTIVE-GUIDE slot.
 */
export const TOPBAR_SLOT_READY = "data-topbar-slot-ready";

/**
 * The live top-bar slot with this id, or null while there is none. Looked up
 * again whenever the DOM changes, because the top bar can be adopted after the
 * caller mounts and can be replaced on navigation.
 */
export function useTopbarSlot(id: string): HTMLElement | null {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    let raf = 0;
    const look = () => {
      raf = 0;
      const el = document.getElementById(id);
      const live = el && el.isConnected && el.hasAttribute(TOPBAR_SLOT_READY) ? el : null;
      setSlot((was) => (was === live ? was : live));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(look);
    };
    schedule();
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: [TOPBAR_SLOT_READY] });
    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [id]);
  return slot;
}
