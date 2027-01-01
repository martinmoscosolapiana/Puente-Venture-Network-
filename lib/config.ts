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

/** The members app. Startups and mentors apply there, so the team reviews them in one place; investors and diaspora still use the /apply form. */
const MEMBERS_APP = "https://app.puentenetwork.com";
export const MEMBERS_URL = `${MEMBERS_APP}/login`;
export const STARTUP_APPLY_URL = `${MEMBERS_APP}/apply/startup`;
export const MENTOR_APPLY_URL = `${MEMBERS_APP}/apply/mentor`;
