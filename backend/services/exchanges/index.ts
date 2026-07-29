import { AvosendExchange } from "./avosend";
import { CBRExchange } from "./cbr";
import { ContactExchange } from "./contact";
import { CoronaExchange } from "./corona";
import { MultitransferExchange } from "./multitransfer";
import { Exchange, ExchangeServiceName } from "./types";

export const ExchangeServices: Record<ExchangeServiceName, Exchange> = {
  [ExchangeServiceName.Avosend]: new AvosendExchange(),
  [ExchangeServiceName.Corona]: new CoronaExchange(),
  [ExchangeServiceName.CBR]: new CBRExchange(),
  [ExchangeServiceName.Contact]: new ContactExchange(),
  [ExchangeServiceName.Multitransfer]: new MultitransferExchange(),
};

export { AvosendExchange } from "./avosend";
export { CBRExchange } from "./cbr";
export { ContactExchange } from "./contact";
export { CoronaExchange } from "./corona";
export { MultitransferExchange } from "./multitransfer";
export * from "./types";
