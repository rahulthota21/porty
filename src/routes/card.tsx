import { createFileRoute } from "@tanstack/react-router";
import {
  FileText,
  Github,
  Globe,
  Linkedin,
  Mail,
  Phone,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

import { Reveal } from "@/components/site/reveal";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { downloadBlob } from "@/lib/download";
import { cardButtons, vcard, type CardButton } from "@/lib/extras";
import { qrPath } from "@/lib/qr";
import { canonical, pageMeta, pageTitle, SITE_URL, siteQuery, t } from "@/lib/site";

export const Route = createFileRoute("/card")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => ({
    meta: pageMeta(
      pageTitle(loaderData, "card.page_title"),
      loaderData?.card.intro ?? loaderData?.settings.headline ?? "",
      "/card",
    ),
    links: canonical("/card"),
  }),
  component: CardPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const icons: Record<CardButton["kind"], LucideIcon> = {
  email: Mail,
  phone: Phone,
  linkedin: Linkedin,
  github: Github,
  website: Globe,
  resume: FileText,
};

const CARD_URL = `${SITE_URL}/card`;

function CardPage() {
  const { content, settings, card } = useSite();
  const buttons = cardButtons(card);
  const intro = card.intro ?? settings.headline;
  const qr = qrPath(CARD_URL);
  const initials = settings.name
    .split(/\s+/)
    .map((w) => w[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const save = () =>
    downloadBlob(
      new Blob([vcard(settings.name, settings.role_label, card)], {
        type: "text/vcard;charset=utf-8",
      }),
      `${settings.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "contact"}.vcf`,
    );

  return (
    <Reveal className="mx-auto w-full max-w-sm pt-10 sm:pt-16">
      <div className="tile flex flex-col items-center p-7 text-center">
        {card.photo_url ? (
          <img
            src={card.photo_url}
            alt={settings.name}
            width={112}
            height={112}
            fetchPriority="high"
            className="size-28 rounded-full border object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-28 items-center justify-center rounded-full bg-primary text-3xl font-semibold tracking-tight text-primary-foreground"
          >
            {initials}
          </span>
        )}
        <h1 className="mt-5 text-2xl font-semibold">{settings.name}</h1>
        {settings.role_label && <p className="label-mono mt-2">{settings.role_label}</p>}
        {intro && <p className="mt-4 text-muted-foreground">{intro}</p>}

        <div className="mt-6 flex w-full flex-col gap-2">
          <button
            type="button"
            onClick={save}
            className="press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <UserPlus className="size-4" />
            {t(content, "card.add_contact")}
          </button>
          {buttons.map((b) => {
            const Icon = icons[b.kind];
            return (
              <a
                key={b.kind}
                href={b.href}
                {...(b.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                className="press inline-flex h-12 items-center justify-center gap-2 rounded-full border px-5 font-medium hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Icon className="size-4" />
                {t(content, `card.${b.kind}`)}
              </a>
            );
          })}
        </div>

        <figure className="mt-8 flex flex-col items-center gap-3 border-t pt-7">
          <svg
            role="img"
            aria-label={t(content, "card.qr_caption")}
            viewBox={`0 0 ${qr.size} ${qr.size}`}
            shapeRendering="crispEdges"
            className="size-40 rounded-xl border bg-white p-1"
          >
            <path d={qr.path} fill="#000" />
          </svg>
          <figcaption className="label-mono">{t(content, "card.qr_caption")}</figcaption>
        </figure>
      </div>
    </Reveal>
  );
}
