import { useChatStore } from '@/store/useChatStore';
import { convId } from '@/lib/storage';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import MessageList from './MessageList';
import Composer from './Composer';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || '?';

export default function ChatPanel() {
  const me = useChatStore((s) => s.me);
  const activeChatId = useChatStore((s) => s.activeChatId);
  const peers = useChatStore((s) => s.peers);
  const messages = useChatStore((s) => s.messages);

  if (!me) return null;

  const peer = activeChatId ? peers[activeChatId] : null;

  if (!peer) {
    return (
      <section className="flex flex-1 items-center justify-center px-6">
        <div className="max-w-md text-center fade-up">
          <div className="mx-auto mb-6 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-primary" />
            <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-primary">
              no chat selected
            </span>
            <span className="h-px w-10 bg-primary" />
          </div>
          <h2 className="text-4xl font-medium leading-tight tracking-tight">
            pick someone <em className="font-serif italic text-primary">from the left.</em>
          </h2>
          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            Each open tab is a person. If the list is empty, open another tab
            in this browser to bring someone online.
          </p>
        </div>
      </section>
    );
  }

  const cid = convId(me.id, peer.id);
  const list = messages[cid] ?? [];

  return (
    <section className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-border bg-background/60 px-6 py-4 backdrop-blur">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 rounded-md">
            <AvatarFallback className="rounded-md bg-accent text-xs font-medium">
              {initials(peer.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-medium">{peer.name}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400/60" />
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
              tab &middot; {peer.id.slice(0, 8)}
            </div>
          </div>
        </div>
        <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
          {list.length} {list.length === 1 ? 'message' : 'messages'}
        </div>
      </header>

      <MessageList messages={list} me={me} peer={peer} />
      <Composer peerName={peer.name} peerId={peer.id} />
    </section>
  );
}
