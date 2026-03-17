"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export function useWishlistCount() {
  const { status } = useSession();
  const isAuthed = status === "authenticated";
  const [count, setCount] = useState(0);

  const load = useCallback(async () => {
    if (!isAuthed) { setCount(0); return; }
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setCount(Array.isArray(data?.ids) ? data.ids.length : 0);
    } catch {}
  }, [isAuthed]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const onChange = () => load();
    window.addEventListener("wishlist:changed", onChange);
    window.addEventListener("wishlist:added", onChange);
    window.addEventListener("wishlist:removed", onChange);
    window.addEventListener("focus", onChange);
    return () => {
      window.removeEventListener("wishlist:changed", onChange);
      window.removeEventListener("wishlist:added", onChange);
      window.removeEventListener("wishlist:removed", onChange);
      window.removeEventListener("focus", onChange);
    };
  }, [load]);

  return { count, isAuthed, loading: status === "loading", refresh: load };
}

