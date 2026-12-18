import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, Check } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { canonical, pageMeta, pageTitle, siteQuery, t } from "@/lib/site";
import { sendMessage } from "@/lib/site.functions";

export const Route = createFileRoute("/contact")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => ({
    meta: pageMeta(
      pageTitle(loaderData, "contact.page_title"),
      loaderData ? t(loaderData.content, "contact.page_intro") : "",
      "/contact",
    ),
    links: canonical("/contact"),
  }),
  component: ContactPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ContactPage() {
  const { content, settings } = useSite();
  const send = useServerFn(sendMessage);
  const [error, setError] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (res) => setError(res.ok ? null : t(content, "contact.error")),
    onError: () => setError(t(content, "contact.error")),
  });
  const sent = mutation.isSuccess && mutation.data.ok;

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const name = get("name");
    const email = get("email");
    const company = get("company");
    const message = get("message");
    if (!name || !EMAIL.test(email) || !message) {
      setError(t(content, "contact.validation"));
      return;
    }
    setError(null);
    mutation.mutate({
      data: { name, email, message, trap: get("website"), ...(company ? { company } : {}) },
    });
  };

  return (
    <>
      <PageHeader
        title={t(content, "contact.page_title")}
        intro={t(content, "contact.page_intro")}
      />
      <Reveal className="grid gap-10 md:grid-cols-5">
        <div className="tile p-6 sm:p-8 md:col-span-3">
          {sent ? (
            <div role="status" className="flex flex-col items-start gap-3 py-10">
              <span className="pop-in flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check className="size-5" />
              </span>
              <h2 className="text-2xl font-semibold">{t(content, "contact.success_title")}</h2>
              <p className="text-muted-foreground">{t(content, "contact.success_body")}</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">{t(content, "contact.name_label")}</Label>
                  <Input id="name" name="name" maxLength={100} autoComplete="name" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t(content, "contact.email_label")}</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    maxLength={255}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">{t(content, "contact.company_label")}</Label>
                <Input id="company" name="company" maxLength={150} autoComplete="organization" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">{t(content, "contact.message_label")}</Label>
                <Textarea id="message" name="message" rows={6} maxLength={5000} required />
              </div>
              {/* Hidden from people; bots tend to fill it in. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                className="hidden"
              />
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={mutation.isPending}
                className="press inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                {mutation.isPending ? t(content, "contact.sending") : t(content, "contact.submit")}
              </button>
            </form>
          )}
        </div>
        {(settings.email || settings.cal_url) && (
          <div className="space-y-8 md:col-span-2">
            {settings.cal_url && (
              <a
                href={settings.cal_url}
                target="_blank"
                rel="noreferrer"
                className="press inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium hover:bg-secondary"
              >
                <CalendarDays className="size-4" />
                {t(content, "contact.book_call")}
              </a>
            )}
            {settings.email && (
              <div>
                <p className="label-mono">{t(content, "contact.direct")}</p>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-2 inline-block break-all text-lg text-primary underline-offset-4 hover:underline"
                >
                  {settings.email}
                </a>
              </div>
            )}
          </div>
        )}
      </Reveal>
    </>
  );
}
