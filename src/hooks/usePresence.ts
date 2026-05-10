import { useEffect } from "react";
import { bus } from "@/lib/bus";
import { useChatStore } from "@/store/useChatStore";

const PING_MS = 3000;
const PRUNE_MS = 2000;
const STALE_MS = 8000;

export function usePresence() {
  const me = useChatStore((s) => s.me);

  useEffect(() => {
    if (!me) return;

    const { upsertPeer, removePeer, pruneStale, receiveMessage } =
      useChatStore.getState();

    const offHello = bus.on("HELLO", (e) => {
      upsertPeer(e.user, Date.now());

      if (e.user.id !== me.id) {
        bus.post({ type: "PING", user: me, ts: Date.now() });
      }
    });

    const offPing = bus.on("PING", (e) => {
      upsertPeer(e.user, e.ts);
    });

    const offBye = bus.on("BYE", (e) => {
      removePeer(e.id);
    });

    const offMsg = bus.on("MESSAGE", (e) => {
      receiveMessage(e.message);
    });

    bus.post({ type: "HELLO", user: me });

    const pingTimer = window.setInterval(() => {
      bus.post({ type: "PING", user: me, ts: Date.now() });
    }, PING_MS);

    const pruneTimer = window.setInterval(() => {
      pruneStale(Date.now(), STALE_MS);
    }, PRUNE_MS);

    const onUnload = () => {
      bus.post({ type: "BYE", id: me.id });
    };
    window.addEventListener("beforeunload", onUnload);

    return () => {
      offHello();
      offPing();
      offBye();
      offMsg();
      window.clearInterval(pingTimer);
      window.clearInterval(pruneTimer);
      window.removeEventListener("beforeunload", onUnload);
      bus.post({ type: "BYE", id: me.id });
    };
  }, [me]);
}
