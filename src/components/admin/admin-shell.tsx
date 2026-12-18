import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Contact,
  Feather,
  Images,
  LayoutList,
  Link2,
  ListOrdered,
  NotebookPen,
  Quote,
  Rows3,
  ExternalLink,
  FolderKanban,
  FolderTree,
  Handshake,
  History,
  Image,
  Inbox,
  Laptop,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  MessageSquareQuote,
  ScrollText,
  Settings,
  Sparkles,
  Type,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { ThemeToggle, useSystemTheme } from "@/components/site/theme";
import { useSite } from "@/components/site/use-site";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { supabase } from "@/lib/supabase/client";
import { safeHex } from "@/lib/site";

type Item = { label: string; icon: LucideIcon } & (
  | { to: "/jackal" }
  | { to: "/jackal/settings" }
  | { to: "/jackal/texts" }
  | { to: "/jackal/tiles" }
  | { to: "/jackal/card" }
  | { to: "/jackal/media" }
  | { to: "/jackal/messages" }
  | { to: "/jackal/history" }
  | { to: "/jackal/$section"; section: string }
);

const ITEMS: Item[] = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/jackal" },
  { label: "Site settings", icon: Settings, to: "/jackal/settings" },
  { label: "Texts", icon: Type, to: "/jackal/texts" },
  { label: "Homepage tiles", icon: LayoutGrid, to: "/jackal/tiles" },
  { label: "Currently", icon: Sparkles, to: "/jackal/$section", section: "currently" },
  { label: "Metrics", icon: BarChart3, to: "/jackal/$section", section: "metrics" },
  { label: "Projects", icon: FolderKanban, to: "/jackal/$section", section: "projects" },
  { label: "Research", icon: BookOpen, to: "/jackal/$section", section: "research" },
  { label: "Experience", icon: Briefcase, to: "/jackal/$section", section: "experience" },
  { label: "Skills", icon: Wrench, to: "/jackal/$section", section: "skills" },
  { label: "Achievements", icon: Award, to: "/jackal/$section", section: "achievements" },
  { label: "Services", icon: Handshake, to: "/jackal/$section", section: "services" },
  {
    label: "Testimonials",
    icon: MessageSquareQuote,
    to: "/jackal/$section",
    section: "testimonials",
  },
  { label: "Changelog", icon: ScrollText, to: "/jackal/$section", section: "changelog" },
  {
    label: "Uses: categories",
    icon: FolderTree,
    to: "/jackal/$section",
    section: "uses-categories",
  },
  { label: "Uses: tools", icon: Laptop, to: "/jackal/$section", section: "uses-items" },
  { label: "Card", icon: Contact, to: "/jackal/card" },
  { label: "Media", icon: Image, to: "/jackal/media" },
  { label: "Messages", icon: Inbox, to: "/jackal/messages" },
  { label: "History", icon: History, to: "/jackal/history" },
];

const BEYOND: Item[] = [
  { label: "Page sections", icon: Rows3, to: "/jackal/$section", section: "beyond-sections" },
  { label: "Quotes", icon: Quote, to: "/jackal/$section", section: "quotes" },
  { label: "Designs", icon: Images, to: "/jackal/$section", section: "designs" },
  { label: "Favorites: groups", icon: FolderTree, to: "/jackal/$section", section: "list-groups" },
  { label: "Favorites: lists", icon: LayoutList, to: "/jackal/$section", section: "lists" },
  { label: "Favorites: items", icon: ListOrdered, to: "/jackal/$section", section: "list-items" },
  { label: "Writing", icon: NotebookPen, to: "/jackal/$section", section: "posts" },
  { label: "Social links", icon: Link2, to: "/jackal/$section", section: "social-links" },
];

function Nav({ items = ITEMS }: { items?: Item[] }) {
  const { setOpenMobile } = useSidebar();
  const close = () => setOpenMobile(false);
  return (
    <SidebarMenu>
      {items.map((item) => {
        const inner = (
          <>
            <item.icon />
            <span>{item.label}</span>
          </>
        );
        const cls = "data-[status=active]:bg-sidebar-accent data-[status=active]:font-medium";
        return (
          <SidebarMenuItem key={item.label}>
            <SidebarMenuButton asChild>
              {item.to === "/jackal/$section" ? (
                <Link
                  to={item.to}
                  params={{ section: item.section }}
                  onClick={close}
                  className={cls}
                >
                  {inner}
                </Link>
              ) : (
                <Link to={item.to} onClick={close} activeOptions={{ exact: true }} className={cls}>
                  {inner}
                </Link>
              )}
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { settings } = useSite();
  const qc = useQueryClient();
  const navigate = useNavigate();
  useSystemTheme();

  const signOut = async () => {
    await qc.cancelQueries();
    qc.removeQueries({ queryKey: ["admin"] });
    await supabase.auth.signOut();
    await navigate({ to: "/", replace: true });
  };

  return (
    <SidebarProvider>
      <style
        dangerouslySetInnerHTML={{ __html: `:root{--brand:${safeHex(settings.accent_color)}}` }}
      />
      <Sidebar>
        <SidebarHeader className="px-4 py-4">
          <p className="truncate text-sm font-semibold tracking-tight">{settings.name}</p>
          <p className="label-mono">Admin</p>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <Nav />
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel className="gap-2">
              <Feather className="size-3.5" /> Beyond
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <Nav items={BEYOND} />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-2 border-b bg-background/80 px-4 py-2.5 backdrop-blur-md">
          <SidebarTrigger aria-label="Toggle menu" />
          <div className="ml-auto flex items-center gap-1">
            <Button asChild variant="ghost" size="sm">
              <a href="/" target="_blank" rel="noreferrer">
                <ExternalLink className="size-4" /> View site
              </a>
            </Button>
            <ThemeToggle label="Toggle theme" />
            <Button variant="ghost" size="sm" onClick={() => void signOut()}>
              <LogOut className="size-4" /> Sign out
            </Button>
          </div>
        </header>
        <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
