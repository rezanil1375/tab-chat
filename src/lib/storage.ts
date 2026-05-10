import type { Message } from './types';

const PREFIX = 'chat:';
const CAP = 500;

export const convId = (a: string, b: string) =>
  [a, b].sort().join('|');

export function loadHistory(): Record<string, Message[]> {
  const out: Record<string, Message[]> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith(PREFIX)) continue;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Message[];
      out[key.slice(PREFIX.length)] = parsed;
    } catch {
      // skip corrupt entry
    }
  }
  return out;
}

export function appendMessage(msg: Message) {
  const key = PREFIX + convId(msg.from, msg.to);
  const raw = localStorage.getItem(key);
  let list: Message[] = [];
  if (raw) {
    try {
      list = JSON.parse(raw) as Message[];
    } catch {
      list = [];
    }
  }
  list.push(msg);
  if (list.length > CAP) list = list.slice(list.length - CAP);
  localStorage.setItem(key, JSON.stringify(list));
}
