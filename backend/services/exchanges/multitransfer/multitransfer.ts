import { Exchange } from "../types";
import { Currency } from "../types";
import { CommissionsRange, CommissionsRequest, CommissionsResponse, CountryCode } from "./types";

export class MultitransferExchange extends Exchange {
  SITE_URL = "https://multitransfer.ru";
  API_URL = "https://api.multitransfer.ru/anonymous/multi/multitransfer-fee-calc/v3/commissions";

  private COUNTRY_CODE = CountryCode.Georgia;
  private RANGE = CommissionsRange.AllPlusLimits;
  private DEFAULT_AMOUNT = 10000;

  private ALLOWED_CURRENCIES = [Currency.GEL, Currency.USD];
  private MAIN_CURRENCY = Currency.RUB;

  private parseRate(rate: string) {
    return Number(Number(rate).toFixed(2));
  }

  private xRequestId() {
    return "58cb9b92-0612-4c56-b5fd-e91d3a686dc5";
  }

  private fhpSessionId() {
    return "03061cd8-8e2c-4006-a520-6048a344a522";
  }

  private buildRequest(): RequestInit {
    return {
      method: "POST",
      headers: {
        accept: "application/json, text/plain, */*",
        "accept-language": "ru",
        "content-type": "application/json",
        "client-id": "multitransfer-web-id",
        origin: this.SITE_URL,
        referer: `${this.SITE_URL}/`,
        "user-agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) " +
          "AppleWebKit/537.36 (KHTML, like Gecko) " +
          "Chrome/150.0.0.0 Safari/537.36",
        fhpsessionid: this.fhpSessionId(),
        "x-request-id": this.xRequestId(),
      },
    };
  }

  private buildBody(currencyOut: Currency): CommissionsRequest {
    return {
      countryCode: this.COUNTRY_CODE,
      range: this.RANGE,
      money: {
        acceptedMoney: {
          amount: this.DEFAULT_AMOUNT,
          currencyCode: Currency.RUB,
        },
        withdrawMoney: { currencyCode: currencyOut },
      },
    };
  }

  async getExchangeRate(currencyIn: typeof Currency.RUB, currencyOut: Currency) {
    if (currencyIn !== Currency.RUB) {
      throw new Error(`Multitransfer supports only ${Currency.RUB} as input currency`);
    }

    const request: RequestInit = {
      ...this.buildRequest(),
      body: JSON.stringify(this.buildBody(currencyOut)),
    };

    try {
      const response = await fetch(this.API_URL, request);
      console.log(this.API_URL, response.status, currencyOut);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const json = (await response.json()) as CommissionsResponse;

      if (json.error.code !== 0) {
        throw new Error(`Multitransfer API error ${json.error.code}: ${json.error.message}`);
      }

      const deliveryType = currencyOut === Currency.GEL ? "to_account" : "to_card";
      const commission = json.fees.find((fee) => fee.deliveryType === deliveryType)?.commissions[0];

      if (!commission) {
        throw new Error(`Multitransfer returned no ${deliveryType} commission for ${currencyOut}`);
      }

      return this.parseRate(commission.money.rate);
    } catch (err) {
      // @TODO: log error
      console.error(err);
      return null;
    }
  }

  get allowedCurrencies() {
    return this.ALLOWED_CURRENCIES;
  }

  get mainCurrency() {
    return this.MAIN_CURRENCY;
  }

  get url() {
    return this.SITE_URL;
  }
}
