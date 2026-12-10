"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Search, Menu, Maximize2, Minimize2 } from "lucide-react";
import { allModuleNavItems } from "@/lib/modules";
import { MobileNav } from "@/components/shell/mobile-nav";
import { NotificationsMenu } from "@/components/shell/notifications-menu";
import { NewMenu } from "@/components/shell/new-menu";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { UserMenu } from "@/components/shell/user-menu";
import { LanguageSwitcher } from "@/components/shell/language-switcher";
import { useT } from "@/components/i18n/language-provider";
import type { NotificationItem } from "@/lib/data/notifications.types";
import { GUIDE_TOPBAR_SLOT_ID, GUIDE_TOPBAR_SLOT_READY } from "@/lib/estimates/interactive-guide";
import { BACKDROP_TOPBAR_SLOT_ID, TOPBAR_SLOT_READY } from "@/lib/ui/use-topbar-slot";

function usePageTitle(): string {
  const pathname = usePathname();
  const items = allModuleNavItems();
  const match = items
    .filter((i) => pathname === i.href || pathname.startsWith(i.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0];
  return match?.label ?? "AEC-flow";
}

export function Topbar({
  notifications,
  collapsed = false,
  onToggleSidebar,
  isFounder = false,
}: {
  notifications: NotificationItem[];
  collapsed?: boolean;
  onToggleSidebar?: () => void;
  isFounder?: boolean;
}) {
  const title = usePageTitle();
  const currentQ = useSearchParams().get("q") ?? "";
  const t = useT();

  // Tell the INTERACTIVE-GUIDE button its slot may be used. An effect runs only
  // after this top bar is live in the browser, so the button is never put into
  // server markup React has not adopted yet.
  const guideSlot = useRef<HTMLDivElement>(null);
  const backdropSlot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    guideSlot.current?.setAttribute(GUIDE_TOPBAR_SLOT_READY, "1");
    backdropSlot.current?.setAttribute(TOPBAR_SLOT_READY, "1");
  }, []);

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-border bg-surface/80 px-4 backdrop-blur sm:px-6 print:hidden">
      <MobileNav isFounder={isFounder} />

      {/* When the sidebar is collapsed (desktop full-screen), show a burger to
          reopen it + the AEC-flow brand (the sidebar brand is hidden). */}
      {collapsed ? (
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={t("Open menu")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-base font-bold tracking-tight text-fg">AEC-flow</span>
        </div>
      ) : null}

      {/* A flex item's default min-width is its content, so a long page title
          ("Building Permits", "Service Proposals") used to push the controls on
          the right off the edge and give every page 50–90px of sideways scroll
          on a phone. `min-w-0 truncate` lets the title give way instead, and
          below `sm` it steps aside altogether — every page already carries its
          own heading, so nothing is lost but the duplicate. */}
      <h1 className="hidden min-w-0 truncate text-base font-semibold text-fg sm:block">
        {t(title)}
      </h1>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        {/* Empty slot beside the full-screen toggle. The Estimates editor moves
            its INTERACTIVE-GUIDE button in here on wide screens (so does the
            Estimates landing screen); on every other page, and in every
            language the guide is not offered in, it stays empty and
            (display: contents) takes no room. */}
        <div ref={guideSlot} id={GUIDE_TOPBAR_SLOT_ID} className="contents" />
        {/* Photo-background users get their Shuffle button here instead of a
            row of its own above every page. Empty (display: contents) otherwise. */}
        <div ref={backdropSlot} id={BACKDROP_TOPBAR_SLOT_ID} className="contents" />
        {/* Full-screen toggle (desktop only) — collapses/expands the sidebar. */}
        {onToggleSidebar ? (
          <button
            type="button"
            onClick={onToggleSidebar}
            title={collapsed ? t("Exit full screen") : t("Full screen")}
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-fg md:inline-flex"
          >
            {collapsed ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span className="hidden lg:inline">{collapsed ? t("Exit full screen") : t("Full screen")}</span>
          </button>
        ) : null}

        <LanguageSwitcher />

        <form action="/search" className="relative hidden sm:block">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input
            key={currentQ}
            type="search"
            name="q"
            defaultValue={currentQ}
            placeholder={t("Search…")}
            className="h-9 w-56 rounded-lg border border-border bg-surface-2 pl-8 pr-3 text-sm text-fg placeholder:text-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
        </form>

        <NewMenu />

        <ThemeToggle />

        <NotificationsMenu initial={notifications} />

        <UserMenu />
      </div>
    </header>
  );
}
