import { Currency } from "../types";

export const CountryCode = {
  Georgia: "GEO",
} as const;

export type CountryCode = (typeof CountryCode)[keyof typeof CountryCode];

export const CommissionsRange = {
  AllPlusLimits: "ALL_PLUS_LIMITS",
} as const;

export type CommissionsRange = (typeof CommissionsRange)[keyof typeof CommissionsRange];

type AcceptedMoney = {
  amount?: number;
  currencyCode: Currency;
};

type WithdrawMoney = {
  amount?: number;
  currencyCode: Currency;
};

export type CommissionsRequest = {
  countryCode: CountryCode;
  range: CommissionsRange;
  money: {
    acceptedMoney: AcceptedMoney;
    withdrawMoney: WithdrawMoney;
  };
};

export type Commission = {
  money: {
    rate: string;
  };
};

export type CommissionsResponse = {
  fees: {
    deliveryType: "to_account" | "to_card" | "to_cash";
    commissions: Commission[];
  }[];
  error: {
    code: number;
    message: string | null;
  };
};
