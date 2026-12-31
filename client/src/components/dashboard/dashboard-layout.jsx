"use client";

// Provide role-aware dashboard navigation, responsive sidebar, and account controls.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutGroup, motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  Home,
  Leaf,
  LayoutDashboard,
  Menu,
  PackageCheck,
  ShieldCheck,
  Sprout,
  Users,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getDashboardRoute } from "@/lib/routes";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardPageSkeleton } from "@/components/shared/loading-skeletons";

// Keep dashboard navigation limited to the signed-in role's work areas.
const roleMenus = {
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Batches", href: "/dashboard/admin/batches", icon: PackageCheck },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: CircleDollarSign },
    { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "Add Batch", href: "/dashboard/operator/add-batch", icon: Sprout },
    { label: "My Batches", href: "/dashboard/operator/my-batches", icon: PackageCheck },
    { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  ],
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: PackageCheck },
    { label: "Payment History", href: "/dashboard/user/payments", icon: CreditCard },
    { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  ],
};

// Keep overview links exact so nested operator pages do not highlight Overview.
function isRouteActive(pathname, href) {
  const overviewHrefs = ["/dashboard/admin", "/dashboard/operator", "/dashboard/user"];
  return pathname === href || (!overviewHrefs.includes(href) && pathname.startsWith(`${href}/`));
}

// Render links with labels on wide screens and accessible icon buttons when collapsed.
function SidebarLinks({ links, pathname, collapsed, onNavigate, groupId = "desktop-sidebar" }) {
  return (
    <LayoutGroup id={groupId}>
      {links.map(({ label, href, icon: Icon }) => {
        const active = isRouteActive(pathname, href);

        return (
          <Link
            key={href}
            href={href}
            title={collapsed ? label : undefined}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={`relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
              active
                ? "text-white"
                : "text-[#5C6B60] hover:bg-[#EDF3E8] hover:text-[#245B3A]"
            } ${collapsed ? "justify-center" : ""}`}
          >
            {active ? (
              <motion.span
                layoutId={`${groupId}-active-pill`}
                className="absolute inset-0 rounded-xl bg-[#245B3A] shadow-sm"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            ) : null}
            <Icon size={19} className="relative z-10 shrink-0" />
            {!collapsed ? <span className="relative z-10">{label}</span> : null}
          </Link>
        );
      })}
    </LayoutGroup>
  );
}

// Show a profile image when available and initials otherwise.
function ProfileIdentity({ user, role, compact = false }) {
  const initials = (user?.name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className={`flex min-w-0 items-center gap-3 ${compact ? "" : "rounded-xl border border-[#E2E8DF] bg-white px-3 py-2"}`}>
      <Avatar className="size-10 shrink-0">
        {user?.image ? <AvatarImage src={user.image} alt={user.name || "Profile photo"} /> : null}
        <AvatarFallback className="bg-[#E6EFE2] text-sm font-bold text-[#245B3A]">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[#26332B]">{user?.name || "KrishiHaat member"}</p>
        <p className="text-xs capitalize text-[#68736A]">{role}</p>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  // Read the role from the Better Auth session and show that role's navigation.
  const user = session?.user;
  const role = user?.role || "user";
  const links = roleMenus[role] || roleMenus.user;

  // End the Better Auth session before returning to the public home page.
  const handleLogout = async () => {
    const { error } = await authClient.signOut();
    if (error) {
      toast.error(error.message || "Unable to log out. Please try again.");
      return;
    }
    toast.success("You have been logged out.");
    router.replace("/");
    router.refresh();
  };

  // Keep dashboard content private while the session is loading or absent.
  if (isPending) {
    return (
      <div className="flex min-h-screen bg-[#F8F7F1]" aria-busy="true" aria-label="Loading dashboard">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E2E8DF] bg-white p-4 lg:flex">
          <div className="mb-8 flex items-center gap-3 px-2">
            <Skeleton className="size-10 rounded-xl" />
            <Skeleton className="h-5 w-28" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-11 w-full rounded-xl" />
            ))}
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-h-[72px] items-center justify-between border-b border-[#E2E8DF] bg-white/70 px-4 sm:px-6 lg:px-8">
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-36" />
            </div>
            <Skeleton className="size-10 rounded-full" />
          </div>
          <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <DashboardPageSkeleton />
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <main className="grid min-h-[70vh] place-items-center bg-[#F8F7F1] p-6">
        <div className="w-full max-w-md rounded-3xl border border-[#E2E8DF] bg-white p-8 text-center shadow-sm">
          <Leaf className="mx-auto mb-4 text-[#4D8B57]" size={30} />
          <h1 className="text-2xl font-semibold text-[#26332B]">Sign in to continue</h1>
          <p className="mt-2 text-sm text-[#68736A]">Your dashboard is available after you sign in.</p>
          <Button nativeButton={false} render={<Link href="/login" />} className="mt-6 rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]">
            Go to login
          </Button>
        </div>
      </main>
    );
  }

  // Keep each dashboard area restricted to the role that owns it.
  const restrictedArea = [
    {
      prefix: "/dashboard/admin",
      role: "admin",
      title: "Admin access required",
      message: "This workspace is available to administrator accounts.",
    },
    {
      prefix: "/dashboard/operator",
      role: "operator",
      title: "Operator access required",
      message: "This workspace is available to farm group operator accounts.",
    },
    {
      prefix: "/dashboard/user",
      role: "user",
      title: "Buyer access required",
      message: "This workspace is available to buyer accounts.",
    },
  ].find(
    (item) => pathname.startsWith(item.prefix) && role !== item.role,
  );

  if (restrictedArea) {
    return (
      <main className="grid min-h-[70vh] place-items-center bg-[#F8F7F1] p-6">
        <div className="w-full max-w-md rounded-3xl border border-[#E2E8DF] bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto mb-4 text-[#4D8B57]" size={30} />
          <h1 className="text-2xl font-semibold text-[#26332B]">{restrictedArea.title}</h1>
          <p className="mt-2 text-sm text-[#68736A]">{restrictedArea.message}</p>
          <Button nativeButton={false} render={<Link href={getDashboardRoute(role)} />} className="mt-6 rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]">
            Return to your dashboard
          </Button>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F5F7F2]">
      {/* Keep desktop navigation fixed in the page flow and independently collapsible. */}
      <aside className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[#E2E8DF] bg-white p-3 transition-[width] duration-200 lg:flex ${collapsed ? "w-[76px]" : "w-64"}`}>
        <div className={`mb-6 flex items-center gap-3 px-2 pt-3 ${collapsed ? "justify-center" : ""}`}>
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#245B3A] text-white"><Leaf size={21} /></span>
          {!collapsed ? <span className="text-lg font-extrabold tracking-tight text-[#245B3A]">Krishi<span className="text-[#4D8B57]">Haat</span></span> : null}
        </div>
        <p className={`mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9AA49B] ${collapsed ? "sr-only" : ""}`}>Workspace</p>
        <nav aria-label="Dashboard navigation" className="flex flex-col gap-1">
          <SidebarLinks links={links} pathname={pathname} collapsed={collapsed} groupId="desktop-sidebar" />
        </nav>
        <div className="mt-auto space-y-3 border-t border-[#E2E8DF] pt-4">
          <Link href="/" title={collapsed ? "Back to Home" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#5C6B60] hover:bg-[#EDF3E8] hover:text-[#245B3A] ${collapsed ? "justify-center" : ""}`}>
            <Home size={19} className="shrink-0" />{!collapsed ? <span>Back to Home</span> : null}
          </Link>
          <ProfileIdentity user={user} role={role} compact={collapsed} />
          <Button type="button" variant="ghost" onClick={handleLogout} className={`w-full justify-start rounded-xl text-[#68736A] hover:bg-[#FBEEEC] hover:text-[#B84036] ${collapsed ? "justify-center px-0" : ""}`} title={collapsed ? "Log out" : undefined}>
            <ArrowLeft size={17} />{!collapsed ? <span>Log out</span> : null}
          </Button>
        </div>
        <Button type="button" variant="outline" size="icon" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed((value) => !value)} className="absolute -right-3 top-24 size-7 rounded-full border-[#DCE4D8] bg-white text-[#245B3A] shadow-sm">
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </Button>
      </aside>

      {/* Keep the main panel narrow enough for tables to scroll on small screens. */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-[72px] items-center justify-between gap-3 border-b border-[#E2E8DF] bg-[#F8F7F1]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button type="button" variant="outline" size="icon" aria-label="Open dashboard menu" onClick={() => setMobileOpen(true)} className="shrink-0 rounded-xl border-[#DCE4D8] text-[#245B3A] lg:hidden">
              <Menu size={19} />
            </Button>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold uppercase tracking-[0.14em] text-[#4D8B57]">{role} dashboard</p>
              <h1 className="truncate text-lg font-semibold text-[#26332B] sm:text-xl">{links.find((item) => isRouteActive(pathname, item.href))?.label || (pathname.endsWith("profile") ? "Profile" : "Workspace")}</h1>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <Link href="/" className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-[#59675D] hover:bg-white hover:text-[#245B3A] sm:flex"><Home size={16} />Home</Link>
            <ProfileIdentity user={user} role={role} />
          </div>
        </header>
        <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>

      {/* Use a compact overlay menu for dashboard navigation on phones and tablets. */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[min(84vw,20rem)] border-0 bg-white p-4 shadow-2xl"
        >
          <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
          <div className="flex h-full flex-col">
            <div className="mb-7 flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2 text-lg font-extrabold text-[#245B3A]" onClick={() => setMobileOpen(false)}><span className="grid size-9 place-items-center rounded-xl bg-[#245B3A] text-white"><Leaf size={18} /></span>KrishiHaat</Link>
              <Button type="button" variant="ghost" size="icon" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={19} /></Button>
            </div>
            <nav aria-label="Dashboard navigation" className="flex flex-col gap-1">
              <SidebarLinks links={links} pathname={pathname} collapsed={false} groupId="mobile-sidebar" onNavigate={() => setMobileOpen(false)} />
            </nav>
            <div className="mt-auto space-y-3 border-t border-[#E2E8DF] pt-4">
              <ProfileIdentity user={user} role={role} />
              <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#5C6B60] hover:bg-[#EDF3E8]"><Home size={18} />Back to Home</Link>
              <Button type="button" variant="ghost" onClick={handleLogout} className="w-full justify-start rounded-xl text-[#B84036]"><ArrowLeft size={17} />Log out</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
