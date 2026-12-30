/** Version of the data policy at /privacidad. Bump it when the policy changes. */
export const POLICY_VERSION = "2026-11";

/** Data controller named in the policy. */
export const DATA_CONTROLLER = {
  name: "Puente Network",
  email: "hola@puentenetwork.com",
  city: "Medellín, Colombia",
};

/** Public contact address (Cloudflare Email Routing). Also receives applications via FormSubmit. */
export const CONTACT_EMAIL = "hola@puentenetwork.com";

/** FormSubmit AJAX endpoint for the /apply form. No API key; the first submission asks hola@ to confirm. */
export const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

/** Airtable form for Batch 1 startup applications (open 12–31 Jan 2027). Founders apply here; mentors, investors and diaspora use the /apply form. */
export const BATCH_FORM_URL = "https://airtable.com/appdI0KbiFTbKJqjo/shrmAFJQTDW20diao";
