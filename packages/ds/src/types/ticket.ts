export type TicketPerson = Readonly<{
  name: string;
  initial: string;
  tint?: string;
  isYou?: boolean;
}>;

export type TicketQa = Readonly<{
  passed: number;
  total: number;
  failed: number;
}>;
