"use client";

// Profile dropdown shared by desktop and mobile navigation.
// Dashboard destinations are selected from the signed-in user's role.
import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut, Sprout } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const dashboardByRole = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

// Create a short avatar fallback when the account has no profile image.
function getInitials(name = "User") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

// Display the account's role beside a small farm-themed icon.
function RoleLabel({ role }) {
  const label = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <span className="flex items-center gap-1 text-xs text-[#68736A]">
      <Sprout size={13} className="text-[#4D8B57]" /> {label}
    </span>
  );
}

export default function UserMenu({ user, onLogout, onNavigate, mobile = false }) {
  // Resolve a safe dashboard destination from the signed-in user's role.
  const role = user?.role?.toLowerCase() || "user";
  const dashboardHref = dashboardByRole[role] || dashboardByRole.user;

  return (
    // The shadcn dropdown keeps profile actions consistent on desktop and mobile.
    <DropdownMenu>
      <DropdownMenuTrigger
        className={`flex items-center gap-2 rounded-full p-1.5 pr-3 text-left transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D8B57] ${
          mobile ? "w-full rounded-xl px-3 py-2.5" : ""
        }`}
      >
        <Avatar>
          {user.image ? <AvatarImage src={user.image} alt={user.name || "Profile"} /> : null}
          <AvatarFallback className="bg-[#dce9d7] text-xs font-bold text-[#245B3A]">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1">
          <span className="block max-w-36 truncate text-sm font-semibold text-[#26332B]">
            {user.name || "My account"}
          </span>
          {mobile ? <RoleLabel role={role} /> : null}
        </span>
        {!mobile ? <ChevronDown size={15} className="text-[#68736A]" /> : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent align={mobile ? "start" : "end"} className="w-60 border-[#E2E8DF] bg-white p-2">
        {/* Show the user's identity and role before the available actions. */}
        {/* Base UI requires a group context around menu group labels. */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 py-2">
            <span className="mb-1 block truncate text-sm font-semibold text-[#26332B]">
              {user.name || "My account"}
            </span>
            <RoleLabel role={role} />
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="bg-[#E2E8DF]" />
        <DropdownMenuItem
          render={<Link href={dashboardHref} />}
          onClick={onNavigate}
          className="cursor-pointer rounded-lg px-3 py-2.5 text-[#26332B] focus:bg-[#edf3e8]"
        >
          <LayoutDashboard size={16} className="text-[#4D8B57]" />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            onLogout?.();
            onNavigate?.();
          }}
          className="cursor-pointer rounded-lg px-3 py-2.5 text-[#B84036] focus:bg-[#fbefed] focus:text-[#B84036]"
        >
          <LogOut size={16} />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
