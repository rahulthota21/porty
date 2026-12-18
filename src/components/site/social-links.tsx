import {
  ArrowUpRight,
  Dribbble,
  Facebook,
  Figma,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  Rss,
  Twitch,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";

import { socialIcon, type SocialIcon, type SocialLink } from "@/lib/beyond";

const ICONS: Record<SocialIcon, LucideIcon> = {
  github: Github,
  linkedin: Linkedin,
  x: Twitter,
  instagram: Instagram,
  youtube: Youtube,
  dribbble: Dribbble,
  figma: Figma,
  twitch: Twitch,
  facebook: Facebook,
  rss: Rss,
  mail: Mail,
  link: Globe,
};

/** "Find me elsewhere": one card per profile; the icon is chosen from the platform name. */
export function SocialLinks({ links }: { links: SocialLink[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {links.map((link, i) => {
        const Icon = ICONS[socialIcon(link.platform, link.url)];
        return (
          <li
            key={link.id}
            className="fade-up-intro"
            style={{ animationDelay: `${Math.min(i, 8) * 0.05}s` }}
          >
            <a
              href={link.url}
              {...(link.url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
              data-glow=""
              suppressHydrationWarning
              className="tile tile-lift group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 p-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <span className="flex size-10 items-center justify-center rounded-full border text-primary transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon aria-hidden className="social-icon size-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{link.platform}</span>
                {link.handle && (
                  <span className="block truncate font-mono text-xs text-muted-foreground">
                    {link.handle}
                  </span>
                )}
              </span>
              <ArrowUpRight
                aria-hidden
                className="size-4 text-muted-foreground transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transform-none"
              />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
