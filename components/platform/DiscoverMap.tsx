"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import MapGL, { Marker, NavigationControl } from "react-map-gl/maplibre";
import { SECTOR_COLOR, SectorIcon } from "@/components/brand/Brand";
import { useTheme } from "@/components/ThemeToggle";
import { fanOffsets } from "@/lib/fan";
import { useI18n } from "@/lib/i18n";
import type { StartupMemberView } from "@/types";
import { StartupCard } from "./StartupCard";

const STYLES = {
  light: "https://tiles.openfreemap.org/styles/positron",
  dark: "https://tiles.openfreemap.org/styles/dark",
};

/** Startup pins coloured by sector. Clicking a pin opens a preview card. */
export default function DiscoverMap({ startups }: { startups: StartupMemberView[] }) {
  const { t } = useI18n();
  const theme = useTheme();
  const [selected, setSelected] = useState<string | null>(null);
  const s = startups.find((x) => x.id === selected);
  const offsets = useMemo(() => fanOffsets(startups, (x) => x.city), [startups]);
  const sectors = Array.from(new Set(startups.map((x) => x.sector)));

  return (
    <div className="relative h-[28rem] overflow-hidden rounded-3xl border border-line sm:h-[34rem]" data-demo="discover-map">
      <MapGL
        initialViewState={{ longitude: -74.6, latitude: 6.4, zoom: 4.9 }}
        mapStyle={STYLES[theme]}
        style={{ width: "100%", height: "100%" }}
        dragRotate={false}
        attributionControl={{ compact: true }}
        onClick={() => setSelected(null)}
      >
        <NavigationControl position="bottom-right" showCompass={false} />
        {startups.map((x) => (
          <Marker key={x.id} longitude={x.lng} latitude={x.lat} anchor="center" offset={offsets.get(x)}>
            <button
              type="button"
              aria-label={`${x.name}, ${t(`sectors.${x.sector}`)}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelected(x.id);
              }}
              className={`flex items-center justify-center rounded-full border-2 border-white text-white shadow-lg transition-transform hover:scale-125 ${selected === x.id ? "h-9 w-9 ring-4 ring-maiz" : "h-7 w-7"}`}
              style={{ background: SECTOR_COLOR[x.sector] }}
            >
              <SectorIcon sector={x.sector} className="h-3.5 w-3.5" />
            </button>
          </Marker>
        ))}
      </MapGL>

      <ul className="pointer-events-none absolute bottom-3 left-3 flex max-w-[calc(100%-5rem)] flex-wrap gap-1.5 rounded-2xl bg-surface/90 p-2 text-[11px] shadow backdrop-blur">
        {sectors.map((sec) => (
          <li key={sec} className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: SECTOR_COLOR[sec] }} aria-hidden />
            {t(`sectors.${sec}`)}
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {s && (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:right-3 sm:top-3 sm:bottom-auto sm:w-80"
          >
            <StartupCard s={s} href={`/app/investor/startups/${s.id}`} compact />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
