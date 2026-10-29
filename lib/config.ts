/** Fixed exchange rate used only to compare cheque sizes in filters. Edit here. */
export const USD_COP_RATE = 4000;

/** Version of the data policy at /privacidad. Stored with every consent. Bump it when the policy changes. */
export const POLICY_VERSION = "2026-10";

/** Data controller named in the policy. Sample placeholder until the legal entity exists. */
export const DATA_CONTROLLER = {
  name: "Puente Venture Network (sample controller – legal entity to be confirmed)",
  email: "datos@puente.example.com",
  city: "Medellín, Colombia",
};

export const toUSD = (amount: number, currency: "USD" | "COP") => (currency === "COP" ? amount / USD_COP_RATE : amount);
export const fromUSD = (usd: number, currency: "USD" | "COP") => (currency === "COP" ? usd * USD_COP_RATE : usd);
