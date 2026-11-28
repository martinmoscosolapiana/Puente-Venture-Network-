import type { Bilingual } from "@/types";

/**
 * Illustrative pins for the public network map. Generic roles only: no names of people,
 * companies, funds or brands. Shown with a clear "Example" label.
 */
export type ExampleKind = "founder" | "diaspora" | "investor";

export interface ExamplePin {
  id: string;
  kind: ExampleKind;
  role: Bilingual;
  /** Where the pin sits on the map (a Colombian city). */
  city: string;
  lng: number;
  lat: number;
  /** For Colombians abroad: where they live now. */
  from?: Bilingual;
}

export const EXAMPLE_PINS: ExamplePin[] = [
  { id: "f1", kind: "founder", role: { en: "Fintech founder", es: "Fundadora fintech" }, city: "Medellín", lng: -75.5812, lat: 6.2442 },
  { id: "f2", kind: "founder", role: { en: "AI/Software founder", es: "Fundador de IA/Software" }, city: "Bogotá", lng: -74.0721, lat: 4.711 },
  { id: "f3", kind: "founder", role: { en: "Agro/Climate founder", es: "Fundadora agro/clima" }, city: "Pereira", lng: -75.6961, lat: 4.8133 },
  { id: "f4", kind: "founder", role: { en: "Logistics founder", es: "Fundador de logística" }, city: "Barranquilla", lng: -74.7813, lat: 10.9685 },
  { id: "f5", kind: "founder", role: { en: "Health founder", es: "Fundadora de salud" }, city: "Cali", lng: -76.532, lat: 3.4516 },
  { id: "f6", kind: "founder", role: { en: "Education founder", es: "Fundador de educación" }, city: "Bucaramanga", lng: -73.1198, lat: 7.1193 },
  { id: "d1", kind: "diaspora", role: { en: "Angel investor", es: "Inversionista ángel" }, from: { en: "London", es: "Londres" }, city: "Medellín", lng: -75.5812, lat: 6.2442 },
  { id: "d2", kind: "diaspora", role: { en: "Product mentor", es: "Mentora de producto" }, from: { en: "San Francisco", es: "San Francisco" }, city: "Bogotá", lng: -74.0721, lat: 4.711 },
  { id: "d3", kind: "diaspora", role: { en: "Growth mentor", es: "Mentor de crecimiento" }, from: { en: "Madrid", es: "Madrid" }, city: "Cali", lng: -76.532, lat: 3.4516 },
  { id: "d4", kind: "diaspora", role: { en: "Operator & angel", es: "Ejecutiva y ángel" }, from: { en: "Miami", es: "Miami" }, city: "Barranquilla", lng: -74.7813, lat: 10.9685 },
  { id: "d5", kind: "diaspora", role: { en: "Engineering mentor", es: "Mentor de ingeniería" }, from: { en: "Toronto", es: "Toronto" }, city: "Bucaramanga", lng: -73.1198, lat: 7.1193 },
  { id: "i1", kind: "investor", role: { en: "Seed investor", es: "Inversionista semilla" }, city: "Bogotá", lng: -74.0721, lat: 4.711 },
  { id: "i2", kind: "investor", role: { en: "Finance mentor", es: "Mentora de finanzas" }, city: "Medellín", lng: -75.5812, lat: 6.2442 },
];
