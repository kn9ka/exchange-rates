import { Currency, Exchange } from "../types";
import { CommissionResponse } from "./types";

const REQUEST_PARAMS = {
  countryCodeFrom: "ru",
  countryIdFrom: "643",
  countryCodeTo: "ge",
  countryIdTo: "268",
  currencyIdFrom: "643",
  currencyIdTo: "840",
  summSend: "30000",
  direction: "from",
  toPrvId: "140633",
};

export class AvosendExchange extends Exchange {
  SITE_URL = "https://avosend.com";
  API_URL = `${this.SITE_URL}/api/comission.php`;

  async getExchangeRate(currencyIn: Currency, currencyOut: Currency) {
    if (currencyIn !== Currency.RUB || currencyOut !== Currency.USD) {
      throw new Error("Avosend supports only RUB to USD");
    }

    try {
      const response = await fetch(this.API_URL, {
        method: "POST",
        headers: {
          "bx-ajax": "true",
          "content-type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams(REQUEST_PARAMS),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      const json = text.match(/\{"fromScale":.*\}\s*$/s)?.[0];

      if (!json) {
        throw new Error("Avosend returned no commission data");
      }

      const data = JSON.parse(json) as CommissionResponse;

      if (data.code !== 0 || !data.convertRate) {
        throw new Error(`Avosend API error: ${data.errorMessage ?? data.code}`);
      }

      return Number((1 / data.convertRate).toFixed(2));
    } catch (err) {
      console.error(err);
      return null;
    }
  }

  get allowedCurrencies() {
    return [Currency.USD];
  }

  get mainCurrency() {
    return Currency.RUB;
  }

  get url() {
    return this.SITE_URL;
  }
}
