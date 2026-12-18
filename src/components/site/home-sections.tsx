import {
  Bot,
  Brain,
  Cloud,
  Code,
  Database,
  FlaskConical,
  Layers,
  LineChart,
  Server,
  ShieldCheck,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import { t } from "@/lib/site";
import { Reveal } from "./reveal";
import { useSite } from "./use-site";

// Icon names the services table can use; anything else falls back to Sparkles.
const ICONS: Record<string, LucideIcon> = {
  bot: Bot,
  brain: Brain,
  cloud: Cloud,
  code: Code,
  database: Database,
  flask: FlaskConical,
  layers: Layers,
  chart: LineChart,
  server: Server,
  shield: ShieldCheck,
  sparkles: Sparkles,
  workflow: Workflow,
};

/** "Work with me". Renders nothing when the services table has no visible rows. */
export function Services() {
  const { content, services } = useSite();
  if (services.length === 0) return null;
  return (
    <section id="services" className="scroll-mt-28 pt-24">
      <Reveal className="pb-8">
        <h2 className="text-2xl font-semibold sm:text-3xl">{t(content, "services.title")}</h2>
      </Reveal>
      <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
        {services.map((s, i) => {
          const Icon = ICONS[(s.icon ?? "").toLowerCase()] ?? Sparkles;
          return (
            <Reveal key={s.id} delay={Math.min(i * 0.06, 0.24)} className="tile p-6">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-6 text-lg font-medium">{s.title}</h3>
              {s.description && (
                <p className="mt-2 leading-relaxed text-muted-foreground">{s.description}</p>
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/** Renders nothing when the testimonials table has no visible rows. */
export function Testimonials() {
  const { content, testimonials } = useSite();
  if (testimonials.length === 0) return null;
  return (
    <section id="testimonials" className="scroll-mt-28 pt-24">
      <Reveal className="pb-8">
        <h2 className="text-2xl font-semibold sm:text-3xl">{t(content, "testimonials.title")}</h2>
      </Reveal>
      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        {testimonials.map((q, i) => (
          <Reveal key={q.id} delay={(i % 2) * 0.08} className="tile">
            <figure className="flex h-full flex-col justify-between gap-8 p-6 sm:p-8">
              <blockquote className="text-lg leading-relaxed">
                <span aria-hidden className="mr-1 text-primary">
                  “
                </span>
                {q.quote}
              </blockquote>
              <figcaption className="flex items-center gap-3">
                {q.avatar_url ? (
                  <img
                    src={q.avatar_url}
                    alt=""
                    width={40}
                    height={40}
                    loading="lazy"
                    className="size-10 rounded-full border object-cover"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="flex size-10 items-center justify-center rounded-full bg-secondary font-medium"
                  >
                    {q.name.charAt(0)}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate font-medium">{q.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {[q.role, q.company].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
