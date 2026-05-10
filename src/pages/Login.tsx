import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChatStore } from "@/store/useChatStore";

export default function Login() {
  const [name, setName] = useState("");
  const login = useChatStore((s) => s.login);
  const navigate = useNavigate();

  const onSubmit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    login(trimmed);
    navigate("/chat");
  };

  return (
    <div className="relative min-h-svh w-full overflow-hidden grain">
      <div className="absolute inset-0 " />

      <div className="relative z-10 flex min-h-svh flex-col">
        <main className="flex flex-1 items-center justify-center px-6">
          <div className="w-full max-w-2xl fade-up">
            <form onSubmit={onSubmit} className="mt-12 space-y-4">
              <label className="block text-[11px] uppercase tracking-[0.32em] text-muted-foreground font-mono">
                your display name
              </label>
              <div className="flex gap-3">
                <Input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. reza"
                  className="h-14 flex-1 rounded-none border-0 border-b-2 border-foreground/20 bg-transparent px-0 text-2xl shadow-none focus-visible:border-primary focus-visible:ring-0 placeholder:text-muted-foreground/50"
                  maxLength={40}
                />
                <Button
                  type="submit"
                  disabled={!name.trim()}
                  className="h-14 rounded-none px-8 text-xs uppercase tracking-[0.28em] font-mono"
                >
                  enter &rarr;
                </Button>
              </div>
            </form>

            <div className="mt-16 dotted-divider text-foreground/30" />

            <ul className="mt-8 grid grid-cols-3 gap-6 text-xs text-muted-foreground">
              <li>
                <div className="mb-1 font-mono uppercase tracking-[0.2em] text-foreground">
                  01
                </div>
                Open multiple tabs to spawn more people.
              </li>
              <li>
                <div className="mb-1 font-mono uppercase tracking-[0.2em] text-foreground">
                  02
                </div>
                Pick someone from the roster, type, hit enter.
              </li>
              <li>
                <div className="mb-1 font-mono uppercase tracking-[0.2em] text-foreground">
                  03
                </div>
                Close the tab and you&rsquo;re gone within seconds.
              </li>
            </ul>
          </div>
        </main>
      </div>
    </div>
  );
}
