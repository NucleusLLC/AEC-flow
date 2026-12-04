"use server";

/**
 * DISMISS / RESTORE on the dashboards' permit alerts (revision reminders and
 * PERMIT DEADLINES). Personal: the change lands on the caller's own preferences,
 * so any signed-in active member may do it, VIEWER included — it changes nothing
 * the practice shares. The key is checked against the shape we issue before it
 * is stored.
 */
import { revalidatePath } from "next/cache";
import { requireActor } from "@/lib/server/actor";
import { isAlertKey } from "@/lib/building-permits/alert-dismissals";
import { dismissPermitAlertFor, restorePermitAlertsFor } from "@/lib/data/permit-alert-dismissals";

type Result = { ok: true } | { ok: false; error: string };

function refresh(): void {
  revalidatePath("/dashboard");
  revalidatePath("/modules/design");
}

export async function dismissPermitAlertAction(key: string): Promise<Result> {
  try {
    if (!isAlertKey(key)) return { ok: false, error: "Unknown alert." };
    const actor = await requireActor();
    await dismissPermitAlertFor(actor.id, key);
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not dismiss the alert." };
  }
}

export async function restorePermitAlertsAction(): Promise<Result> {
  try {
    const actor = await requireActor();
    await restorePermitAlertsFor(actor.id);
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not restore the alerts." };
  }
}
