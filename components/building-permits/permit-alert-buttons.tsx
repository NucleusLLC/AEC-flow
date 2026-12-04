"use client";

/**
 * The two buttons on the dashboards' permit alerts: DISMISS one row (switches
 * its blinking light off for you until its date changes) and RESTORE (brings
 * every dismissed alert back). Labels arrive already translated from the server
 * board, so this file needs no translation hook.
 */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BellOff, RotateCcw } from "lucide-react";
import { dismissPermitAlertAction, restorePermitAlertsAction } from "@/app/(app)/dashboard/permit-alert-actions";

export function DismissAlertButton({ alertKey, label, title }: { alertKey: string; label: string; title: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <button
      type="button"
      title={error ?? title}
      aria-label={title}
      disabled={pending}
      data-dismiss-alert={alertKey}
      onClick={() =>
        start(async () => {
          const r = await dismissPermitAlertAction(alertKey);
          if (r.ok) router.refresh();
          else setError(r.error);
        })
      }
      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors disabled:opacity-50 ${
        error ? "border-red-600 text-red-600" : "border-border text-muted hover:border-fg/40 hover:text-fg"
      }`}
    >
      <BellOff className="h-3 w-3" aria-hidden />
      {label}
    </button>
  );
}

export function RestoreAlertsButton({ label }: { label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      data-restore-alerts
      onClick={() =>
        start(async () => {
          const r = await restorePermitAlertsAction();
          if (r.ok) router.refresh();
        })
      }
      className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-widest text-muted hover:text-fg disabled:opacity-50"
    >
      <RotateCcw className="h-3 w-3" aria-hidden />
      {label}
    </button>
  );
}
