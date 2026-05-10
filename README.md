# tabchat — Cross-Tab Chat

Browser-only chat where each tab is a person. No backend. Tabs sync via
`BroadcastChannel`, history persists in `localStorage`.

## Run

```bash
pnpm install
pnpm dev
```

Open the printed URL in **two or more tabs** of the same browser. Pick a
different display name in each. They will see each other in the online
roster and can exchange messages in real time.

```bash
pnpm build      # production build
pnpm preview    # preview the build
```

## Architecture

```
src/
├─ lib/
│  ├─ bus.ts            BroadcastChannel pub/sub (typed events)
│  ├─ storage.ts        localStorage history (chat:<convId>, capped 500/conv)
│  └─ types.ts          User, Peer, Message, BusEvent
├─ store/
│  └─ useChatStore.ts   Zustand store: me, peers, messages, activeChatId
├─ hooks/
│  └─ usePresence.ts    HELLO / PING (3s) / BYE / prune (8s stale)
├─ components/
│  ├─ ui/               shadcn primitives (button, input, card, …)
│  └─ chat/             Sidebar, ChatPanel, MessageList, Composer
└─ pages/
   ├─ Login.tsx         display-name entry
   └─ Chat.tsx          2-column shell, mounts presence hook
```

### State management

**Zustand**. Single store `useChatStore` holds:

- `me` — local user `{ id, name }`, generated per tab via `crypto.randomUUID()`
- `peers` — `Record<id, { id, name, lastSeen }>` of other live tabs
- `messages` — `Record<convId, Message[]>` (convId = sorted `a|b`)
- `activeChatId` — currently selected peer

Actions: `login`, `logout`, `upsertPeer`, `removePeer`, `pruneStale`,
`setActiveChat`, `sendMessage`, `receiveMessage`.

### Cross-tab transport

`BroadcastChannel('cross-tab-chat')`. Four event types:

| Event     | When                                  |
|-----------|---------------------------------------|
| `HELLO`   | on join; existing tabs reply with PING|
| `PING`    | every 3s; updates peer `lastSeen`     |
| `BYE`     | on `beforeunload` / explicit logout   |
| `MESSAGE` | on send; receiver appends + persists  |

Stale peers (no PING within 8s) are pruned every 2s. This catches
crashed/killed tabs that miss `beforeunload`.

### History

Each conversation is stored under `chat:<min(id)>|<max(id)>` in
`localStorage`, capped at 500 messages (FIFO). On `login`, all `chat:*`
entries are hydrated into the store. Reload preserves history; closing
the tab does not (each tab is a fresh user identity).

## Stack

- React 19 + TypeScript, Vite
- Zustand (state)
- shadcn/ui (base-nova) + Tailwind v4
- react-router v7
- Geist Variable (display + body)

## Notes

- Tabs in the **same browser, same origin** see each other. Different
  browsers / private windows are isolated.
- Display names need not be unique; tab ids are. The sidebar shows a
  short id under each name.
- Self-chat is not possible (own id is filtered from the roster).
