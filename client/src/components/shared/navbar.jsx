"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import { Leaf, Menu } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import UserMenu from "@/components/shared/user-menu";

const publicLinks = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "About", href: "/about" },
];

// Keep the home link exact; section links also stay active on nested pages.
function isActive(pathname, href) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

// Render the same public links in both the desktop bar and mobile sheet.
function NavLinks({ links, pathname, onNavigate, mobile = false, groupId = "desktop-nav" }) {
  return (
    <LayoutGroup id={groupId}>
      {links.map((link) => {
        const active = isActive(pathname, link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={`relative rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "text-[#245B3A]"
                : "text-[#59675D] hover:bg-[#f3f5ef] hover:text-[#245B3A]"
            } ${mobile ? "w-full" : ""}`}
          >
            {active ? (
              <motion.span
                layoutId={`${groupId}-active-pill`}
                className="absolute inset-0 rounded-full bg-[#edf3e8]"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            ) : null}
            <span className="relative z-10">{link.label}</span>
          </Link>
        );
      })}
    </LayoutGroup>
  );
}

export default function Navbar({ user = null, onLogout, showAI = false }) {
  // Read the current route so the matching public link can be highlighted.
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  // Prefer an explicitly supplied user, otherwise use Better Auth's current session.
  const activeUser = user ?? session?.user ?? null;

  // End the Better Auth session before running optional app-level logout behavior.
  const handleLogout = async () => {
    try {
      const { error } = await authClient.signOut();

      if (error) {
        throw new Error(
          error.message || "Unable to log out. Please try again.",
        );
      }

      await onLogout?.();
      toast.success("You have been logged out.");
      router.refresh();
    } catch (error) {
      toast.error(error?.message || "Unable to log out. Please try again.");
    }
  };

  // Only show the assistant link when its page is available in the app.
  const links = showAI
    ? [
        ...publicLinks.slice(0, 2),
        { label: "AI Assistant", href: "/ai-assistant" },
        publicLinks[2],
      ]
    : publicLinks;

  // Use the dashboard's own workspace header and navigation on all dashboard routes.
  if (pathname.startsWith("/dashboard")) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-[#E2E8DF] bg-[#F8F7F1]/95 shadow-[0_3px_18px_rgba(36,91,58,0.04)] backdrop-blur-md">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8 lg:px-10"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg text-[#245B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D8B57]"
          aria-label="KrishiHaat home"
        >
          <motion.span
            className="grid size-10 place-items-center rounded-2xl bg-[#245B3A] text-white"
            whileHover={{ rotate: -10, scale: 1.06 }}
            transition={{ type: "spring", stiffness: 320, damping: 20 }}
          >
            <Leaf size={21} strokeWidth={2.3} />
          </motion.span>
          <span className="text-xl font-extrabold tracking-[-0.06em]">
            Krishi<span className="text-[#4D8B57]">Haat</span>
          </span>
        </Link>

        {/* Keep the full navigation for wide screens; use the sheet below tablets. */}
        <div className="hidden items-center gap-1 lg:flex">
          <NavLinks links={links} pathname={pathname} groupId="desktop-nav" />
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {/* Show profile actions for signed-in users, otherwise show auth links. */}
          {activeUser ? (
            <UserMenu user={activeUser} onLogout={handleLogout} />
          ) : isPending ? null : (
            <>
              <Button
                variant="ghost"
                nativeButton={false}
                render={<Link href="/login" />}
                className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#245B3A] hover:bg-[#edf3e8]"
              >
                Login
              </Button>
              <Button
                nativeButton={false}
                render={<Link href="/register" />}
                className="h-auto rounded-full bg-[#245B3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#19482d]"
              >
                Register
              </Button>
            </>
          )}
        </div>

        {/* Mobile Navigation */}
        <div className="lg:hidden">
          {/* The shadcn Sheet provides the collapsed navigation on small screens. */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                  className="size-10 rounded-full text-[#245B3A] hover:bg-[#edf3e8]"
                />
              }
            >
              <Menu size={21} />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="border-[#E2E8DF] bg-[#F8F7F1]"
            >
              <SheetHeader className="border-b border-[#E2E8DF] px-1 pb-4">
                <SheetTitle className="text-left text-[#245B3A]">
                  KrishiHaat
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1">
                <NavLinks
                  links={links}
                  pathname={pathname}
                  mobile
                  groupId="mobile-nav"
                  onNavigate={() => setMobileOpen(false)}
                />
              </div>
              {activeUser ? (
                <div className="mt-5 border-t border-[#E2E8DF] pt-4">
                  <UserMenu
                    user={activeUser}
                    onLogout={handleLogout}
                    onNavigate={() => setMobileOpen(false)}
                    mobile
                  />
                </div>
              ) : isPending ? null : (
                <div className="mt-5 flex gap-3 border-t border-[#E2E8DF] pt-4">
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href="/login" />}
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full border-[#245B3A] text-[#245B3A]"
                  >
                    Login
                  </Button>
                  <Button
                    nativeButton={false}
                    render={<Link href="/register" />}
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]"
                  >
                    Register
                  </Button>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
