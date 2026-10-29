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
    draft: "Borrador de ejemplo. Debe ser revisado por un abogado en Colombia antes de recibir datos reales.",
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
          "Datos de identificación y contacto (nombre, correo, teléfono, perfil de LinkedIn), datos de la empresa o del fondo (registro, sector, etapa, ingresos por rango, equipo, financiación), respuestas a las preguntas de la aplicación y notas de la llamada de verificación.",
          "No pedimos datos sensibles. Los campos opcionales, como si la empresa es liderada por mujeres o si un fundador vive fuera de Colombia, son voluntarios: puede no responderlos.",
        ],
      },
      {
        title: "4. Finalidades",
        body: [
          "Evaluar y verificar su aplicación, incluida la llamada de verificación y la revisión periódica cada 12 meses.",
          "Publicar en el perfil público solo los campos que usted autorizó, y mostrar a los miembros verificados con sesión iniciada los datos de perfil para miembros y de contacto.",
          "Facilitar presentaciones entre miembros que ambos aceptan.",
          "Producir estadísticas agregadas y anónimas sobre la red (por ejemplo, la página de Impacto).",
          "Cumplir obligaciones legales.",
        ],
      },
      {
        title: "5. Qué es público y qué no",
        body: [
          "Público: los campos de perfil que usted marca como públicos.",
          "Solo miembros verificados: datos de contacto y detalles del perfil para miembros.",
          "Solo el equipo de revisión: puntajes de verificación, respuestas a las preguntas de carácter, documentos legales y notas de la llamada. Nunca se publican.",
        ],
      },
      {
        title: "6. Sus derechos",
        body: [
          "Conocer, actualizar y rectificar sus datos; solicitar prueba de la autorización; ser informado sobre el uso de sus datos; presentar quejas ante la SIC; revocar la autorización o pedir la supresión de sus datos cuando no exista un deber legal de conservarlos; y acceder gratuitamente a sus datos.",
        ],
      },
      {
        title: "7. Cómo ejercer sus derechos",
        body: [
          `Escriba a ${c.email}. Atendemos consultas en un máximo de 10 días hábiles y reclamos en un máximo de 15 días hábiles, según los artículos 14 y 15 de la Ley 1581 de 2012.`,
        ],
      },
      {
        title: "8. Autorización",
        body: ["La casilla de consentimiento de cada formulario es su autorización previa, expresa e informada. Guardamos la versión de esta política que usted aceptó y la fecha."],
      },
      {
        title: "9. Conservación y seguridad",
        body: [
          "Conservamos los datos mientras sea miembro y hasta 24 meses después de su última verificación, o hasta que pida su supresión, salvo deber legal. Las aplicaciones rechazadas se eliminan a los 24 meses.",
          "Los datos privados se guardan separados del sitio público, con acceso restringido al equipo de revisión.",
        ],
      },
      {
        title: "10. Transmisión internacional",
        body: ["El sitio puede alojarse con proveedores fuera de Colombia (por ejemplo, en Estados Unidos). Solo usamos proveedores con niveles adecuados de protección de datos."],
      },
      {
        title: "11. Lo que Puente no hace",
        body: ["Puente verifica que los miembros sean reales y estén activos. No recomienda, avala ni asesora sobre ninguna inversión. No vendemos datos personales."],
      },
    ],
  },
  en: {
    title: "Personal data policy",
    draft: "Sample draft. It must be reviewed by a lawyer in Colombia before any real data is collected.",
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
          "Identification and contact details (name, email, phone, LinkedIn profile), company or fund details (registration, sector, stage, revenue band, team, funding), your answers to the application questions, and notes from the verification call.",
          "We don't ask for sensitive data. Optional fields, such as whether the company is women-led or whether a founder lives outside Colombia, are voluntary: you can leave them blank.",
        ],
      },
      {
        title: "4. Purposes",
        body: [
          "To assess and verify your application, including the verification call and re-verification every 12 months.",
          "To publish on your public profile only the fields you authorised, and to show members-only profile and contact details to verified, logged-in members.",
          "To arrange introductions that both members accept.",
          "To produce aggregated, anonymous statistics about the network (for example, the Impact page).",
          "To meet legal obligations.",
        ],
      },
      {
        title: "5. What is public and what is not",
        body: [
          "Public: the profile fields you mark as public.",
          "Verified members only: contact details and members-only profile details.",
          "Review team only: vetting scores, answers to the character questions, legal documents and call notes. Never published.",
        ],
      },
      {
        title: "6. Your rights",
        body: [
          "To know, update and correct your data; to request proof of your authorisation; to be told how your data is used; to complain to the SIC; to withdraw your authorisation or ask for your data to be deleted where there is no legal duty to keep it; and to access your data free of charge.",
        ],
      },
      {
        title: "7. How to exercise your rights",
        body: [`Write to ${c.email}. We answer enquiries within 10 working days and complaints within 15 working days, as required by articles 14 and 15 of Law 1581 of 2012.`],
      },
      { title: "8. Authorisation", body: ["The consent checkbox on each form is your prior, express and informed authorisation. We store the version of this policy you accepted and the date."] },
      {
        title: "9. Retention and security",
        body: [
          "We keep data while you are a member and for up to 24 months after your last verification, or until you ask us to delete it, unless the law requires otherwise. Rejected applications are deleted after 24 months.",
          "Private data is stored separately from the public site, with access limited to the review team.",
        ],
      },
      { title: "10. International transfer", body: ["The site may be hosted by providers outside Colombia (for example, in the United States). We only use providers with adequate data protection."] },
      { title: "11. What Puente does not do", body: ["Puente verifies that members are real and active. It does not recommend, endorse or advise on any investment. We don't sell personal data."] },
    ],
  },
};
