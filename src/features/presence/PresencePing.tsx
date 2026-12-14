"use client";

import { useEffect, useRef } from "react";
import { PING_INTERVAL_MS } from "@/lib/presence";

const VISITOR_KEY = "edict_visitor_id_v1";

function visitorId(): string {
  let id = window.localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

/** Gửi nhịp tim "đang dùng web" cho trang quản trị (chỉ khi tab đang hiện) */
export function PresencePing({ token, tab }: { token?: string; tab: string }) {
  const tabRef = useRef(tab);
  tabRef.current = tab;

  useEffect(() => {
    let stopped = false;
    const ping = () => {
      if (stopped || document.visibilityState !== "visible") return;
      void fetch("/api/presence", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ visitorId: visitorId(), token, tab: tabRef.current }),
        keepalive: true,
      }).catch(() => undefined);
    };
    ping();
    const timer = window.setInterval(ping, PING_INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") ping();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [token]);

  return null;
}
