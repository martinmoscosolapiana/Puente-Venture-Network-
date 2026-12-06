"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useRadar } from "@/lib/radar/store";
import { Icon, type IconName } from "./ui";

const TOP: { href: string; label: string; icon: IconName }[] = [
  { href: "/radar", label: "Search roles", icon: "search" },
  { href: "/radar/map", label: "Map", icon: "map" },
  { href: "/radar/startups", label: "Startups", icon: "briefcase" },
  { href: "/radar/matches", label: "Your matches", icon: "stack" },
  { href: "/radar/saved", label: "Saved", icon: "bookmark" },
  { href: "/radar/alerts", label: "Alerts", icon: "bell" },
];
const BOTTOM: { href: string; label: string; icon: IconName }[] = [
  { href: "/radar/guide", label: "Guide", icon: "book" },
  { href: "/radar/newsletter", label: "Newsletter", icon: "mail" },
  { href: "/radar/hire", label: "Hire for my startup", icon: "building" },
  { href: "/radar/featured", label: "Get featured · 3 slots left", icon: "megaphone" },
];

const isActive = (path: string, href: string) => (href === "/radar" ? path === "/radar" : path.startsWith(href));

function NavItem({ href, label, icon, path, wide }: { href: string; label: string; icon: IconName; path: string; wide: boolean }) {
  const on = isActive(path, href);
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={on ? "page" : undefined}
      className={`group relative flex h-11 items-center gap-3 rounded-xl px-3 transition-colors ${on ? "bg-niebla text-ink" : "text-muted hover:bg-niebla hover:text-ink"}`}
    >
      <Icon name={icon} className="h-5 w-5 shrink-0" />
      {wide ? (
        <span className="truncate text-sm font-medium">{label}</span>
      ) : (
        <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs font-medium text-paper opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          {label}
        </span>
      )}
      {icon === "megaphone" && <span className="absolute left-7 top-2 h-2 w-2 rounded-full bg-sol" aria-hidden />}
    </Link>
  );
}

/** Radar's app shell: a slim icon rail on the left (labels when expanded), a bottom bar on phones. */
export function RadarShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/radar";
  const [sidebar, setSidebar] = useRadar("sidebar");
  const [account] = useRadar("account");
  const labels = sidebar === "labels";
  const bare = path === "/radar/join" || path === "/radar/onboarding";

  if (bare) return <div className="min-h-dvh bg-crema">{children}</div>;

  return (
    <div className="flex min-h-dvh bg-crema">
      <aside className={`sticky top-0 z-40 hidden h-dvh shrink-0 flex-col border-r border-line bg-paper py-4 md:flex ${labels ? "w-56 px-3" : "w-[76px] px-3"}`}>
        <Link href="/radar" className="mb-4 flex h-11 items-center gap-2.5 px-2" aria-label="Puente Radar home">
          <Logo color="var(--verde)" className="h-7 w-auto shrink-0" />
          {labels && (
            <span className="font-display text-lg font-bold tracking-tight">
              puente <span className="text-verde">radar</span>
            </span>
          )}
        </Link>
        <nav className="flex flex-col gap-1" aria-label="Radar">
          <button
            type="button"
            onClick={() => setSidebar(labels ? "slim" : "labels")}
            aria-label={labels ? "Hide labels" : "Show labels"}
            className="flex h-11 items-center gap-3 rounded-xl px-3 text-muted transition-colors hover:bg-niebla hover:text-ink"
          >
            <Icon name="panel" />
            {labels && <span className="text-sm font-medium">Hide labels</span>}
          </button>
          {TOP.map((n) => (
            <NavItem key={n.href} {...n} path={path} wide={labels} />
          ))}
        </nav>
        <nav className="mt-auto flex flex-col gap-1" aria-label="More">
          {BOTTOM.map((n) => (
            <NavItem key={n.href} {...n} path={path} wide={labels} />
          ))}
          <div className="flex items-center gap-1 px-1.5">
            <ThemeToggle />
          </div>
          <Link
            href={account ? "/radar/profile" : "/radar/join"}
            aria-label={account ? "Your profile" : "Sign in"}
            className={`mt-1 flex h-11 items-center gap-3 rounded-xl px-2 ${account ? "" : "bg-ink text-paper"}`}
          >
            {account ? (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-verde font-display font-bold text-on-verde">{account[0]?.toUpperCase()}</span>
            ) : (
              <Icon name="arrow" className="ml-1 h-5 w-5" />
            )}
            {labels && <span className="truncate text-sm font-medium">{account ? "Your profile" : "Sign in"}</span>}
          </Link>
        </nav>
      </aside>

      <div className="min-w-0 flex-1 pb-20 md:pb-0">
        <div className="flex items-center justify-between border-b border-line bg-paper px-4 py-3 md:hidden">
          <Link href="/radar" className="flex items-center gap-2" aria-label="Puente Radar home">
            <Logo color="var(--verde)" className="h-6 w-auto" />
            <span className="font-display font-bold">
              puente <span className="text-verde">radar</span>
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Link href={account ? "/radar/profile" : "/radar/join"} className="rounded-lg bg-ink px-3 py-1.5 text-sm font-semibold text-paper">
              {account ? "Profile" : "Sign in"}
            </Link>
          </div>
        </div>
        {children}
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-line bg-paper py-2 md:hidden" aria-label="Radar">
        {[TOP[0], TOP[1], TOP[2], TOP[4], BOTTOM[0]].map((n) => (
          <Link key={n.href} href={n.href} aria-current={isActive(path, n.href) ? "page" : undefined} className={`flex flex-col items-center gap-0.5 px-2 text-[0.65rem] font-medium ${isActive(path, n.href) ? "text-verde" : "text-muted"}`}>
            <Icon name={n.icon} />
            {n.label.split(" ")[0]}
          </Link>
        ))}
      </nav>
    </div>
  );
}
