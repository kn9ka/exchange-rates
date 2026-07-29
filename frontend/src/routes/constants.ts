export const Exchanges = {
  Avosend: 'avosend',
  CBR: 'cbr',
  Corona: 'corona',
  Contact: 'contact',
  Multitransfer: 'multitransfer',
} as const;

export type Exchanges = (typeof Exchanges)[keyof typeof Exchanges];

export const ExchangeNames = {
  [Exchanges.Avosend]: 'Avosend',
  [Exchanges.CBR]: 'Official',
  [Exchanges.Corona]: 'Zolotaya korona',
  [Exchanges.Contact]: 'CONTACT',
  [Exchanges.Multitransfer]: 'Multitransfer',
};
