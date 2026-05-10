export type User = {
  id: string;
  name: string;
};

export type Peer = User & {
  lastSeen: number;
};

export type Message = {
  id: string;
  from: string;
  to: string;
  text: string;
  ts: number;
};

export type BusEvent =
  | { type: 'HELLO'; user: User }
  | { type: 'PING'; user: User; ts: number }
  | { type: 'BYE'; id: string }
  | { type: 'MESSAGE'; message: Message };
