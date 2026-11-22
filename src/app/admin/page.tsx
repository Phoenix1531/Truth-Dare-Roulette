import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { AdminApp } from "@/components/admin/AdminApp";
import { GATE_COOKIE, SESSION_COOKIE, verifyToken } from "@/lib/adminAuth";

// Decided per request from the cookies; never prerendered or cached.
export const dynamic = "force-dynamic";

/**
 * Hidden route: without an unlock pass (15 crown taps) or a live session it is a
 * plain 404, rendered by the same not-found page as any unknown URL.
 */
async function access() {
  const jar = await cookies();
  const expiresAt = verifyToken(jar.get(SESSION_COOKIE)?.value, "session");
  const unlocked = verifyToken(jar.get(GATE_COOKIE)?.value, "gate") !== null;
  return { expiresAt, allowed: !!expiresAt || unlocked };
}

/** Locked, even the tab title matches the ordinary 404 page, so nothing gives the route away. */
export async function generateMetadata(): Promise<Metadata> {
  const { allowed } = await access();
  return {
    title: allowed ? "Admin · Truth or Dare Roulette" : "Page not found · Truth or Dare Roulette",
    robots: { index: false, follow: false },
  };
}

export default async function AdminPage() {
  const { expiresAt, allowed } = await access();
  if (!allowed) notFound();
  return <AdminApp initialExpiresAt={expiresAt} />;
}
