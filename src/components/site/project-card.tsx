import { Link } from "@tanstack/react-router";
import { motion, useMotionValue, useSpring } from "motion/react";
import type { MouseEvent } from "react";

import { safeHex } from "@/lib/site";
import type { Project } from "@/lib/site.types";

export function ProjectCard({
  project,
  viewLabel,
  priority = false,
}: {
  project: Project;
  viewLabel: string;
  priority?: boolean;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 350, damping: 30, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 350, damping: 30, mass: 0.4 });

  const track = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };
  const metricColor = project.accent_color ? { color: safeHex(project.accent_color) } : undefined;

  return (
    <Link
      to="/work/$slug"
      params={{ slug: project.slug }}
      className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <div
        onMouseMove={track}
        onMouseEnter={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          // Start at the cursor instead of gliding in from the corner.
          for (const [v, p] of [
            [x, e.clientX - r.left],
            [sx, e.clientX - r.left],
            [y, e.clientY - r.top],
            [sy, e.clientY - r.top],
          ] as const)
            v.jump(p);
        }}
        data-glow=""
        className="relative aspect-[16/10] overflow-hidden rounded-2xl border bg-muted"
      >
        {project.cover_image_url && (
          <img
            src={project.cover_image_url}
            alt=""
            width={1536}
            height={960}
            loading={priority ? "eager" : "lazy"}
            {...(priority ? { fetchPriority: "high" as const } : {})}
            className="size-full object-cover transition-opacity duration-500 group-hover:opacity-0 group-focus-visible:opacity-0 dark:opacity-90"
          />
        )}
        {project.key_metric && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-card opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
            <span
              className="text-6xl font-semibold tracking-tighter text-primary sm:text-7xl lg:text-8xl"
              style={metricColor}
            >
              {project.key_metric}
            </span>
            {project.key_metric_label && (
              <span className="label-mono">{project.key_metric_label}</span>
            )}
          </div>
        )}
        <motion.span
          aria-hidden
          style={{ x: sx, y: sy }}
          className="pointer-events-none absolute left-3 top-3 hidden rounded-full bg-foreground px-3 py-1.5 text-xs font-medium text-background opacity-0 transition-opacity duration-200 group-hover:opacity-100 [@media(hover:hover)]:block"
        >
          {viewLabel}
        </motion.span>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="min-w-0 truncate text-lg font-medium">{project.title}</h3>
        {project.key_metric && (
          <span className="shrink-0 font-mono text-xs text-muted-foreground">
            {project.key_metric} {project.key_metric_label}
          </span>
        )}
      </div>
      {project.summary && <p className="mt-1 text-muted-foreground">{project.summary}</p>}
    </Link>
  );
}
