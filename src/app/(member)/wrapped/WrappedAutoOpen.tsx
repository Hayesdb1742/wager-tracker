"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Sends a member who hasn't seen this season's Wrapped straight into it. The layout only
 * renders this while the server has no record of them opening it, and opening /wrapped
 * writes that record -- so it fires once per member, on whichever device they use first.
 */
export function WrappedAutoOpen() {
  const router = useRouter();
  const pathname = usePathname();
  const fired = useRef(false);

  useEffect(() => {
    // The layout survives client-side navigation, so this only ever acts on the first
    // page of a visit. If that page is already /wrapped, there is nothing to do -- and
    // closing the story must not bounce them back into it.
    if (fired.current) return;
    fired.current = true;
    if (!pathname.startsWith("/wrapped")) router.push("/wrapped");
  }, [pathname, router]);

  return null;
}
