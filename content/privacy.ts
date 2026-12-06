import { DATA_CONTROLLER, POLICY_VERSION } from "@/lib/config";
import type { Locale } from "@/types";

/*
 * Data policy (Política de Tratamiento de Datos Personales) under Ley 1581 de 2012 and
 * Decreto 1377 de 2013 (now in Decreto Único 1074 de 2015). DRAFT: needs review by a
 * Colombian lawyer before real personal data is collected.
 */

export interface PolicySection {
  title: string;
  body: string[];
}

const c = DATA_CONTROLLER;

export const POLICY: Record<Locale, { title: string; draft: string; version: string; sections: PolicySection[] }> = {
  es: {
    title: "Política de tratamiento de datos personales",
    draft: "Esta política está en revisión legal y puede actualizarse. Si tienes preguntas, escríbenos a hola@puentenetwork.com.",
    version: `Versión ${POLICY_VERSION}`,
    sections: [
      {
        title: "1. Responsable del tratamiento",
        body: [`${c.name}. Domicilio: ${c.city}. Correo para asuntos de datos personales: ${c.email}.`],
      },
      {
        title: "2. Marco legal",
        body: ["Esta política cumple la Ley Estatutaria 1581 de 2012 y el Decreto 1377 de 2013 (compilado en el Decreto Único 1074 de 2015), y las instrucciones de la Superintendencia de Industria y Comercio (SIC)."],
      },
      {
        title: "3. Datos que tratamos",
        body: [
          "Datos de identificación y contacto (nombre, correo, ciudad y país, perfil de LinkedIn), datos de la startup (nombre, sitio web, sector, etapa) o de su experiencia (cargo, empresa, áreas en las que puede ayudar), sus respuestas en la aplicación y notas de la llamada.",
          "No pedimos datos sensibles. Los campos opcionales, como si la empresa es liderada por mujeres o si un fundador vive fuera de Colombia, son voluntarios: puede no responderlos.",
          "En las páginas de empleos: si se inscribe como embajador, su nombre, startup, cargo, LinkedIn y correo; si hace una pregunta a una startup, su pregunta, su correo y, si lo da, su nombre; si aplica al Piloto Puente Fellows 2027, sus datos de contacto, ciudad, nivel de estudios, trabajo actual y sus respuestas. No pedimos ni guardamos hojas de vida.",
          "Al aplicar a un empleo, usted aplica en el sitio de la startup; Puente no recibe su aplicación. Solo contamos el clic.",
        ],
      },
      {
        title: "4. Finalidades",
        body: [
          "Evaluar y verificar su aplicación, incluida la llamada de verificación y la revisión periódica cada 12 meses.",
          "Contactarle sobre su aplicación y, si usted lo acepta, presentarle a otros miembros de la red. Solo compartimos sus datos de contacto con otra persona cuando ambas partes aceptan la presentación.",
          "Producir estadísticas agregadas y anónimas sobre la red.",
          "Embajadores: verificar que trabaja en la startup, contarle entre sus embajadores y darle un enlace de referido. Preguntas: moderarlas, publicarlas sin su nombre ni su correo y avisarle cuando tengan respuesta. Piloto Fellows: evaluar su interés y contactarle sobre el piloto.",
          "Cumplir obligaciones legales.",
        ],
      },
      {
        title: "5. Medición y cookies",
        body: [
          "Contamos de forma propia, sin servicios de terceros, cuántas veces se ve un empleo, se hace clic en Aplicar, se comparte por WhatsApp, se usa un filtro del mapa o se envía un formulario. Estos conteos no incluyen su nombre, correo ni dirección IP.",
          "Si llega por el enlace de un embajador, guardamos su código en una cookie propia (puente_ref) durante 30 días para saber que llegó por esa persona. No identifica a quien visita.",
        ],
      },
      {
        title: "6. Qué es público y qué no",
        body: [
          "No publicamos sus datos en el sitio web. Sus datos de contacto solo se comparten con otro miembro cuando ambas partes aceptan una presentación.",
          "Solo el equipo de revisión: notas de la revisión y de la llamada. Nunca se publican.",
          "Las preguntas aprobadas se publican en el perfil de la startup sin el nombre ni el correo de quien pregunta. De los embajadores aprobados solo mostramos cuántos hay en cada startup.",
        ],
      },
      {
        title: "7. Sus derechos",
        body: [
          "Conocer, actualizar y rectificar sus datos; solicitar prueba de la autorización; ser informado sobre el uso de sus datos; presentar quejas ante la SIC; revocar la autorización o pedir la supresión de sus datos cuando no exista un deber legal de conservarlos; y acceder gratuitamente a sus datos.",
        ],
      },
      {
        title: "8. Cómo ejercer sus derechos",
        body: [
          `Escriba a ${c.email}. Atendemos consultas en un máximo de 10 días hábiles y reclamos en un máximo de 15 días hábiles, según los artículos 14 y 15 de la Ley 1581 de 2012.`,
        ],
      },
      {
        title: "9. Autorización",
        body: ["La casilla de consentimiento de cada formulario es su autorización previa, expresa e informada. Guardamos la versión de esta política que usted aceptó y la fecha."],
      },
      {
        title: "10. Conservación y seguridad",
        body: [
          "Conservamos los datos mientras sea miembro y hasta 24 meses después de su última verificación, o hasta que pida su supresión, salvo deber legal. Las aplicaciones rechazadas se eliminan a los 24 meses.",
          "Los datos privados se guardan separados del sitio público, con acceso restringido al equipo de revisión.",
        ],
      },
      {
        title: "11. Transmisión internacional",
        body: ["El sitio se aloja en Vercel, el formulario de aplicación se envía a través de FormSubmit y los formularios de empleos (embajadores, preguntas, Fellows) se guardan en una base de datos de Neon, todos con servidores fuera de Colombia (por ejemplo, en Estados Unidos). Solo usamos proveedores con niveles adecuados de protección de datos."],
      },
      {
        title: "12. Lo que Puente no hace",
        body: ["Puente verifica que los miembros sean reales y estén activos. No recomienda, avala ni asesora sobre ninguna inversión. No vendemos datos personales."],
      },
    ],
  },
  en: {
    title: "Personal data policy",
    draft: "This policy is under legal review and may be updated. If you have questions, write to hola@puentenetwork.com.",
    version: `Version ${POLICY_VERSION}`,
    sections: [
      { title: "1. Data controller", body: [`${c.name}. Address: ${c.city}. Contact for personal data matters: ${c.email}.`] },
      {
        title: "2. Legal framework",
        body: ["This policy complies with Colombia's Statutory Law 1581 of 2012 and Decree 1377 of 2013 (compiled in Single Decree 1074 of 2015), and the instructions of the Superintendence of Industry and Commerce (SIC)."],
      },
      {
        title: "3. Data we process",
        body: [
          "Identification and contact details (name, email, city and country, LinkedIn profile), startup details (name, website, sector, stage) or details of your experience (role, company, areas you can help with), your answers in the application, and notes from the call.",
          "We don't ask for sensitive data. Optional fields, such as whether the company is women-led or whether a founder lives outside Colombia, are voluntary: you can leave them blank.",
          "On the jobs pages: if you sign up as an ambassador, your name, startup, role, LinkedIn and email; if you ask a startup a question, your question, your email and, if you give it, your name; if you apply to the 2027 Puente Fellows Pilot, your contact details, city, education, current job and answers. We don't ask for or keep CVs.",
          "When you apply to a job, you apply on the startup's site; Puente doesn't receive your application. We only count the click.",
        ],
      },
      {
        title: "4. Purposes",
        body: [
          "To assess and verify your application, including the verification call and re-verification every 12 months.",
          "To contact you about your application and, if you agree, introduce you to other members of the network. We only share your contact details with someone else when both sides accept the introduction.",
          "To produce aggregated, anonymous statistics about the network.",
          "Ambassadors: to verify that you work at the startup, count you among its ambassadors and give you a referral link. Questions: to moderate them, publish them without your name or email, and tell you when they're answered. Fellows Pilot: to assess your interest and contact you about the pilot.",
          "To meet legal obligations.",
        ],
      },
      {
        title: "5. Measurement and cookies",
        body: [
          "We count, ourselves and without third-party services, how often a job is viewed, Apply is clicked, something is shared on WhatsApp, a map filter is used or a form is sent. These counts don't include your name, email or IP address.",
          "If you arrive through an ambassador's link, we keep their code in a first-party cookie (puente_ref) for 30 days so we know you came through them. It doesn't identify the visitor.",
        ],
      },
      {
        title: "6. What is public and what is not",
        body: [
          "We don't publish your data on the website. Your contact details are only shared with another member when both sides accept an introduction.",
          "Review team only: review and call notes. Never published.",
          "Approved questions are published on the startup's profile without the asker's name or email. For approved ambassadors we only show how many there are at each startup.",
        ],
      },
      {
        title: "7. Your rights",
        body: [
          "To know, update and correct your data; to request proof of your authorisation; to be told how your data is used; to complain to the SIC; to withdraw your authorisation or ask for your data to be deleted where there is no legal duty to keep it; and to access your data free of charge.",
        ],
      },
      {
        title: "8. How to exercise your rights",
        body: [`Write to ${c.email}. We answer enquiries within 10 working days and complaints within 15 working days, as required by articles 14 and 15 of Law 1581 of 2012.`],
      },
      { title: "9. Authorisation", body: ["The consent checkbox on each form is your prior, express and informed authorisation. We store the version of this policy you accepted and the date."] },
      {
        title: "10. Retention and security",
        body: [
          "We keep data while you are a member and for up to 24 months after your last verification, or until you ask us to delete it, unless the law requires otherwise. Rejected applications are deleted after 24 months.",
          "Private data is stored separately from the public site, with access limited to the review team.",
        ],
      },
      { title: "11. International transfer", body: ["The site is hosted on Vercel, the application form is sent through FormSubmit, and the jobs forms (ambassadors, questions, Fellows) are stored in a Neon database, all with servers outside Colombia (for example, in the United States). We only use providers with adequate data protection."] },
      { title: "12. What Puente does not do", body: ["Puente verifies that members are real and active. It does not recommend, endorse or advise on any investment. We don't sell personal data."] },
    ],
  },
};
