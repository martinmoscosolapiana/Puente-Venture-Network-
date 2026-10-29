/**
 * Partner logos for the website's ecosystem section. Add only organisations that have given
 * written permission. The section stays hidden while SHOW_PARTNERS (lib/config.ts) is false.
 */
export interface Partner {
  name: string;
  /** Path under /public, e.g. "/partners/name.svg". */
  logo: string;
  url?: string;
}

export const PARTNERS: Partner[] = [];
