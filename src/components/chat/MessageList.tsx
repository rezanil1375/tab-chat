import { useEffect, useMemo, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { Message, User, Peer } from '@/lib/types';

const fmtTime = (ts: number) =>
  new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const fmtDay = (ts: number) =>
  new Date(ts).toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

type Props = {
  messages: Message[];
  me: User;
  peer: Peer;
};

export default function MessageList({ messages, me, peer }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const v = el.querySelector('[data-radix-scroll-area-viewport]');
    if (v) (v as HTMLElement).scrollTop = (v as HTMLElement).scrollHeight;
  }, [messages.length, peer.id]);

  const groups = useMemo(() => {
    const out: { day: string; items: Message[] }[] = [];
    let currentDay = '';
    for (const m of messages) {
      const d = fmtDay(m.ts);
      if (d !== currentDay) {
        out.push({ day: d, items: [m] });
        currentDay = d;
      } else {
        out[out.length - 1].items.push(m);
      }
    }
    return out;
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center px-8 text-center">
        <div className="max-w-sm">
          <div className="mx-auto mb-6 h-px w-16 bg-primary" />
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.32em] text-muted-foreground">
            transmission begins
          </div>
          <p className="text-lg leading-relaxed text-foreground/80">
            No messages with{' '}
            <span className="text-primary">{peer.name}</span> yet. Send the
            first one.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea ref={ref} className="flex-1">
      <div className="mx-auto max-w-3xl space-y-6 px-6 py-8">
        {groups.map((g, gi) => (
          <div key={gi} className="space-y-2">
            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
                {g.day}
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            {g.items.map((m) => {
              const mine = m.from === me.id;
              return (
                <div
                  key={m.id}
                  className={cn(
                    'flex w-full bubble-in',
                    mine ? 'justify-end' : 'justify-start',
                  )}
                >
                  <div
                    className={cn(
                      'group max-w-[72%] flex flex-col',
                      mine ? 'items-end' : 'items-start',
                    )}
                  >
                    <div
                      className={cn(
                        'px-4 py-2.5 text-[15px] leading-relaxed',
                        mine
                          ? 'bg-primary text-primary-foreground rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl rounded-br-sm'
                          : 'bg-card text-card-foreground rounded-tl-2xl rounded-tr-2xl rounded-br-2xl rounded-bl-sm border border-border',
                      )}
                    >
                      {m.text}
                    </div>
                    <div
                      className={cn(
                        'mt-1 flex items-center gap-2 px-1 font-mono text-[10px] tabular-nums text-muted-foreground',
                        mine && 'flex-row-reverse',
                      )}
                    >
                      <span>{mine ? 'you' : peer.name.toLowerCase()}</span>
                      <span className="opacity-60">&middot;</span>
                      <span>{fmtTime(m.ts)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
