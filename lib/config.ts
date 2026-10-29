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

/**
 * Ecosystem / partners section on the website. Keep false until real partners have given
 * written permission; then add them to content/partners.ts and set this to true.
 */
export const SHOW_PARTNERS = false;

/** Public contact address shown in the footer. Placeholder until a real inbox exists. */
export const CONTACT_EMAIL = "hola@puente.example.com";
