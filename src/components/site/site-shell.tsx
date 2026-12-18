import { Link, useHydrated } from "@tanstack/react-router";
import { MotionConfig } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

import { TooltipProvider } from "@/components/ui/tooltip";
import { safeHex, t } from "@/lib/site";
import { FloatingDock, WhereNext } from "./section-navigation";
import { Hint } from "./hint";
import { ThemeToggle, useSystemTheme } from "./theme";
import { useSite } from "./use-site";

const navLink =
  "press shrink-0 whitespace-nowrap rounded-full px-1.5 py-1.5 text-[0.8125rem] tracking-tight min-[400px]:px-2 sm:px-3 sm:text-sm sm:tracking-normal text-muted-foreground hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground";

export function SiteShell({ children }: { children: ReactNode }) {
  const { settings, content, social } = useSite();
  const hydrated = useHydrated();
  const header = useRef<HTMLElement>(null);
  const footer = useRef<HTMLElement>(null);
  useSystemTheme();

  // Cursor spotlight: cards marked data-glow learn where the pointer is; CSS draws the glow
  // and keeps it off on touch devices and for reduced motion.
  useEffect(() => {
    if (!settings.effect_spotlight) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-glow]") : null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [settings.effect_spotlight]);

  const year = new Date().getUTCFullYear();
  const footerLinks = [
    settings.email
      ? { label: t(content, "footer.email_label"), href: `mailto:${settings.email}` }
      : null,
    settings.linkedin_url
      ? { label: t(content, "footer.linkedin_label"), href: settings.linkedin_url }
      : null,
    settings.github_url
      ? { label: t(content, "footer.github_label"), href: settings.github_url }
      : null,
    // Profiles switched on for the footer under Beyond → Social links.
    ...social.map((l) => ({ label: l.platform, href: l.url })),
  ].filter((l) => l !== null);

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={250} disableHoverableContent>
        <style
          dangerouslySetInnerHTML={{ __html: `:root{--brand:${safeHex(settings.accent_color)}}` }}
        />
        <div
          data-testid="site-shell"
          data-hydrated={hydrated}
          data-effects={settings.effect_spotlight ? "glow" : undefined}
          className="flex min-h-screen flex-col"
        >
          <header
            ref={header}
            className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md"
          >
            <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-5 py-3 sm:px-8">
              <Hint text={content["hint.home"]}>
                <Link
                  to="/"
                  className="group mr-auto inline-flex items-baseline text-xl font-semibold leading-none tracking-[-0.045em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-[1.375rem]"
                >
                  {settings.name}
                  <span aria-hidden className="wordmark-dot ml-0.5 text-primary">
                    .
                  </span>
                </Link>
              </Hint>
              <nav className="no-scrollbar order-3 -mx-2 flex w-[calc(100%+1rem)] items-center justify-between gap-0 overflow-x-auto sm:order-none sm:justify-start sm:gap-0.5 sm:mx-0 sm:w-auto">
                <Link to="/work" className={navLink}>
                  {t(content, "nav.work")}
                </Link>
                <Link to="/research" className={navLink}>
                  {t(content, "nav.research")}
                </Link>
                <Link to="/experience" className={navLink}>
                  {t(content, "nav.experience")}
                </Link>
                <Link to="/contact" className={navLink}>
                  {t(content, "nav.contact")}
                </Link>
                <Link to="/beyond" className={navLink} activeOptions={{ exact: false }}>
                  {t(content, "nav.beyond")}
                </Link>
              </nav>
              <Hint text={content["hint.theme"]}>
                <ThemeToggle label={t(content, "nav.theme_toggle")} className="ml-2" />
              </Hint>
            </div>
            <div
              aria-hidden
              className="scroll-progress absolute inset-x-0 -bottom-px h-px bg-primary"
            />
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">
            {children}
            <WhereNext />
          </main>

          <footer ref={footer} className="mt-24 border-t">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {(
                  [
                    ["/changelog", "footer.changelog"],
                    ["/uses", "footer.uses"],
                    ["/card", "footer.card"],
                  ] as const
                ).map(([to, key]) => (
                  <li key={to}>
                    <Link
                      to={to}
                      className="link-grow text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {t(content, key)}
                    </Link>
                  </li>
                ))}
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      className="link-grow text-muted-foreground transition-colors hover:text-foreground"
                      {...(l.href.startsWith("http")
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="font-mono text-xs text-muted-foreground">
                © {year} {settings.name}. {t(content, "footer.copyright")}
              </p>
            </div>
          </footer>
        </div>
        <FloatingDock header={header} footer={footer} />
      </TooltipProvider>
    </MotionConfig>
  );
}
