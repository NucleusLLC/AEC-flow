/**
 * What is left of a permit alert board once the signed-in user has dismissed
 * rows on it: a count and RESTORE. No lamp, no colour, no blinking.
 *
 * `inline` = a footer inside a board that still has live rows; otherwise it
 * stands alone in the board's place (every row dismissed).
 */
import { BellOff } from "lucide-react";
import { fmt } from "@/lib/i18n/format";
import { RestoreAlertsButton } from "@/components/building-permits/permit-alert-buttons";

export function DismissedLine({
  count,
  label,
  inline = false,
  t,
}: {
  count: number;
  label?: string;
  inline?: boolean;
  t: (s: string) => string;
}) {
  const text = count === 1 ? t("1 dismissed") : fmt(t("{count} dismissed"), { count });
  return (
    <div
      data-dismissed-line
      className={
        inline
          ? "mt-2 flex items-center gap-2 border-t border-border/60 pt-2 text-[11px] text-faint"
          : "flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-[11px] text-faint"
      }
    >
      <BellOff className="h-3.5 w-3.5" aria-hidden />
      {label && <span className="font-semibold uppercase tracking-widest text-muted">{label}</span>}
      <span className="font-mono">{text}</span>
      <span className="ml-auto">
        <RestoreAlertsButton label={t("RESTORE")} />
      </span>
    </div>
  );
}
