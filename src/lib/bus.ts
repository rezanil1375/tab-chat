import type { BusEvent } from './types';

const CHANNEL = 'cross-tab-chat';

type Handler<T extends BusEvent['type']> = (
  event: Extract<BusEvent, { type: T }>,
) => void;

class Bus {
  private channel: BroadcastChannel;
  private listeners = new Map<string, Set<(e: BusEvent) => void>>();

  constructor() {
    this.channel = new BroadcastChannel(CHANNEL);
    this.channel.onmessage = (e: MessageEvent<BusEvent>) => {
      const data = e.data;
      const set = this.listeners.get(data.type);
      if (!set) return;
      for (const fn of set) fn(data);
    };
  }

  post(event: BusEvent) {
    this.channel.postMessage(event);
  }

  on<T extends BusEvent['type']>(type: T, handler: Handler<T>): () => void {
    let set = this.listeners.get(type);
    if (!set) {
      set = new Set();
      this.listeners.set(type, set);
    }
    const wrapped = handler as (e: BusEvent) => void;
    set.add(wrapped);
    return () => set!.delete(wrapped);
  }

  close() {
    this.channel.close();
    this.listeners.clear();
  }
}

export const bus = new Bus();
