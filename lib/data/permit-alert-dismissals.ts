/**
 * The signed-in user's dismissed permit alerts — SERVER-ONLY (Prisma).
 *
 * Stored on the user's own row (User.preferences.permitAlertDismissals), read
 * by the signed-in user's id (session / requireActor), never by an id the browser sends.
 * The rules for what goes in the list live in lib/building-permits/alert-dismissals.ts.
 */
import { getServerSession } from "next-auth";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { readDismissals, withDismissal, withoutDismissals } from "@/lib/building-permits/alert-dismissals";

async function sessionUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
}

/** Keys this user dismissed; empty outside a session. */
export async function getMyPermitAlertDismissals(): Promise<string[]> {
  const userId = await sessionUserId();
  if (!userId) return [];
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { preferences: true } });
  return readDismissals(user?.preferences);
}

async function rewrite(userId: string, change: (prefs: unknown) => Record<string, unknown>): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { preferences: true } });
  if (!user) throw new Error("You must be signed in.");
  await prisma.user.update({
    where: { id: userId },
    data: { preferences: change(user.preferences) as Prisma.InputJsonValue },
  });
}

/** Switch one alert off for this user (the actor the server action resolved). */
export async function dismissPermitAlertFor(userId: string, key: string): Promise<void> {
  await rewrite(userId, (prefs) => withDismissal(prefs, key));
}

/** Bring every dismissed alert back for this user. */
export async function restorePermitAlertsFor(userId: string): Promise<void> {
  await rewrite(userId, withoutDismissals);
}
