import { create } from 'zustand';
import type { Message, Peer, User } from '@/lib/types';
import { bus } from '@/lib/bus';
import { appendMessage, convId, loadHistory } from '@/lib/storage';

type ChatState = {
  me: User | null;
  peers: Record<string, Peer>;
  messages: Record<string, Message[]>;
  activeChatId: string | null;

  login: (name: string) => void;
  logout: () => void;
  upsertPeer: (user: User, ts: number) => void;
  removePeer: (id: string) => void;
  pruneStale: (now: number, maxAgeMs: number) => void;
  setActiveChat: (peerId: string | null) => void;
  sendMessage: (text: string) => void;
  receiveMessage: (msg: Message) => void;
};

export const useChatStore = create<ChatState>((set, get) => ({
  me: null,
  peers: {},
  messages: {},
  activeChatId: null,

  login: (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const me: User = { id: crypto.randomUUID(), name: trimmed };
    const messages = loadHistory();
    set({ me, messages, peers: {}, activeChatId: null });
  },

  logout: () => {
    const me = get().me;
    if (me) bus.post({ type: 'BYE', id: me.id });
    set({ me: null, peers: {}, activeChatId: null });
  },

  upsertPeer: (user, ts) => {
    const me = get().me;
    if (me && user.id === me.id) return;
    set((state) => ({
      peers: {
        ...state.peers,
        [user.id]: { ...user, lastSeen: ts },
      },
    }));
  },

  removePeer: (id) => {
    set((state) => {
      if (!state.peers[id]) return state;
      const next = { ...state.peers };
      delete next[id];
      const activeChatId =
        state.activeChatId === id ? null : state.activeChatId;
      return { peers: next, activeChatId };
    });
  },

  pruneStale: (now, maxAgeMs) => {
    set((state) => {
      const next: Record<string, Peer> = {};
      let changed = false;
      for (const [id, p] of Object.entries(state.peers)) {
        if (now - p.lastSeen <= maxAgeMs) {
          next[id] = p;
        } else {
          changed = true;
        }
      }
      if (!changed) return state;
      const activeChatId =
        state.activeChatId && !next[state.activeChatId]
          ? null
          : state.activeChatId;
      return { peers: next, activeChatId };
    });
  },

  setActiveChat: (peerId) => set({ activeChatId: peerId }),

  sendMessage: (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const { me, activeChatId } = get();
    if (!me || !activeChatId) return;
    const msg: Message = {
      id: crypto.randomUUID(),
      from: me.id,
      to: activeChatId,
      text: trimmed,
      ts: Date.now(),
    };
    const cid = convId(msg.from, msg.to);
    set((state) => ({
      messages: {
        ...state.messages,
        [cid]: [...(state.messages[cid] ?? []), msg],
      },
    }));
    appendMessage(msg);
    bus.post({ type: 'MESSAGE', message: msg });
  },

  receiveMessage: (msg) => {
    const me = get().me;
    if (!me || msg.to !== me.id) return;
    const cid = convId(msg.from, msg.to);
    set((state) => ({
      messages: {
        ...state.messages,
        [cid]: [...(state.messages[cid] ?? []), msg],
      },
    }));
    appendMessage(msg);
  },
}));
