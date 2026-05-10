import { useChatStore } from '@/store/useChatStore';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || '?';

export default function Sidebar() {
  const me = useChatStore((s) => s.me);
  const peers = useChatStore((s) => s.peers);
  const activeChatId = useChatStore((s) => s.activeChatId);
  const setActiveChat = useChatStore((s) => s.setActiveChat);
  const logout = useChatStore((s) => s.logout);
  const navigate = useNavigate();

  const list = Object.values(peers).sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  const onLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside className="flex h-full w-[300px] shrink-0 flex-col border-r border-border bg-sidebar/80 backdrop-blur">
      <div className="flex items-center justify-between border-b border-border px-5 py-5">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-medium tracking-tight">tabchat</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
            v1
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
          live
        </span>
      </div>

      <div className="flex items-center justify-between px-5 pt-5 pb-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-muted-foreground">
          online &middot; {list.length}
        </span>
        <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_12px] shadow-primary/60" />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-3">
        {list.length === 0 ? (
          <div className="mx-2 mt-6 rounded-md border border-dashed border-border/70 px-4 py-8 text-center text-xs text-muted-foreground">
            <div className="mb-2 font-mono uppercase tracking-[0.24em]">
              empty room
            </div>
            <p className="leading-relaxed">
              Open another tab and pick a name to start chatting.
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {list.map((peer, idx) => {
              const active = activeChatId === peer.id;
              return (
                <li key={peer.id}>
                  <button
                    type="button"
                    onClick={() => setActiveChat(peer.id)}
                    className={cn(
                      'group flex w-full items-center gap-3 rounded-md px-3 py-3 text-left transition',
                      active
                        ? 'bg-primary/10 text-foreground ring-1 ring-primary/40'
                        : 'hover:bg-accent/50 text-foreground/90',
                    )}
                  >
                    <span
                      className={cn(
                        'font-mono text-[10px] tabular-nums w-5',
                        active ? 'text-primary' : 'text-muted-foreground',
                      )}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <Avatar className="h-9 w-9 rounded-md">
                      <AvatarFallback
                        className={cn(
                          'rounded-md text-xs font-medium',
                          active
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-accent',
                        )}
                      >
                        {initials(peer.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">
                        {peer.name}
                      </div>
                      <div className="truncate font-mono text-[10px] text-muted-foreground">
                        {peer.id.slice(0, 8)}
                      </div>
                    </div>
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        active ? 'bg-primary' : 'bg-emerald-400/80',
                      )}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      {me && (
        <div className="border-t border-border px-5 py-4">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.32em] text-muted-foreground">
            you
          </div>
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 rounded-md">
              <AvatarFallback className="rounded-md bg-foreground text-background text-xs font-medium">
                {initials(me.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{me.name}</div>
              <div className="truncate font-mono text-[10px] text-muted-foreground">
                {me.id.slice(0, 8)}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="h-8 rounded-none border border-border px-3 font-mono text-[10px] uppercase tracking-[0.24em] hover:bg-destructive/10 hover:text-destructive"
            >
              exit
            </Button>
          </div>
        </div>
      )}
    </aside>
  );
}
