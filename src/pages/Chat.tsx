import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useChatStore } from "@/store/useChatStore";
import { usePresence } from "@/hooks/usePresence";
import Sidebar from "@/components/chat/Sidebar";
import ChatPanel from "@/components/chat/ChatPanel";

export default function Chat() {
  const me = useChatStore((s) => s.me);
  usePresence();

  useEffect(() => {
    document.documentElement.classList.add("dark");
    return () => {
      // keep dark even after unmount; toggle off only if you want light
    };
  }, []);

  if (!me) return <Navigate to="/" replace />;

  return (
    <div className="grain relative flex h-svh w-full overflow-hidden">
      <Sidebar />
      <ChatPanel />
    </div>
  );
}
