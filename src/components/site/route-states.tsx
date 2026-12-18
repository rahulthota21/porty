import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { t } from "@/lib/site";
import { useSite } from "./use-site";

export function RouteError({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const { content } = useSite();
  return (
    <div className="py-24 text-center">
      <p className="text-muted-foreground">{t(content, "contact.error")}</p>
      <button
        type="button"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
        className="mt-6 rounded-full border px-4 py-2 text-sm"
      >
        ↻
      </button>
    </div>
  );
}

/** The 404 page. `message` overrides the body, e.g. for a project that does not exist. */
export function NotFound({ message }: { message?: string }) {
  const { content } = useSite();
  return (
    <div className="fade-up-intro flex min-h-[60vh] flex-col items-start justify-center py-20">
      <p className="label-mono flex items-center gap-2">
        <span className="h-px w-6 bg-primary" />
        {t(content, "notfound.code")}
      </p>
      <h1 className="mt-5 text-4xl font-semibold sm:text-6xl">{t(content, "notfound.title")}</h1>
      <p className="mt-4 max-w-md text-lg text-muted-foreground">
        {message ?? t(content, "notfound.body")}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/"
          className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {t(content, "notfound.home")}
        </Link>
        <Link
          to="/work"
          className="inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium transition-colors hover:bg-secondary"
        >
          {t(content, "work.view_all")}
        </Link>
      </div>
    </div>
  );
}

export function RouteNotFound() {
  return <NotFound />;
}

export function ProjectNotFound() {
  const { content } = useSite();
  return <NotFound message={t(content, "project.not_found")} />;
}
