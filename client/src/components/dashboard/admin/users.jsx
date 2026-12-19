"use client";

// Render role filters and operator verification actions for administrator accounts.
import { useState } from "react";
import { Activity, BadgeCheck, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyTableState, PageHeading, TableFrame } from "./shared";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("all");
  const [search, setSearch] = useState("");
  const filteredUsers = users.filter(
    (user) =>
      (roleFilter === "all" || user.role === roleFilter) &&
      `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase()),
  );

  // Update local verification state until the user-management API is connected.
  const toggleVerified = (user) => {
    setUsers((current) =>
      current.map((item) =>
        item.id === user.id ? { ...item, verified: !item.verified } : item,
      ),
    );
    toast.success(user.verified ? "Operator verification removed." : "Operator verified.");
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeading
        eyebrow="Account management"
        title="Manage users"
        description="Review account details and manage verification for farmer operators."
      />

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E9EDE7] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="font-semibold text-[#26332B]">
            All accounts <span className="ml-1 text-xs font-normal text-[#879289]">{filteredUsers.length} shown</span>
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#879289]" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search users"
                className="h-10 rounded-xl border-[#DCE4D8] pl-9 sm:w-52"
              />
            </div>
            <select
              aria-label="Filter users by role"
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="h-10 rounded-xl border border-[#DCE4D8] bg-white px-3 text-sm text-[#354239]"
            >
              <option value="all">All roles</option>
              <option value="user">User</option>
              <option value="operator">Operator</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        <TableFrame>
          <thead>
            <tr className="border-b border-[#E9EDE7] bg-[#FAFBF9] text-xs font-semibold uppercase tracking-wide text-[#879289]">
              <th className="px-5 py-4">User</th>
              <th className="px-5 py-4">Role</th>
              <th className="px-5 py-4">District</th>
              <th className="px-5 py-4">Joined</th>
              <th className="px-5 py-4">Verification</th>
              <th className="px-5 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <EmptyTableState columns={6} message="No users found." />
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-[#EEF1EC] last:border-0">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E6EFE2] bg-cover bg-center text-xs font-bold text-[#245B3A]"
                        style={user.image ? { backgroundImage: `url('${user.image}')` } : undefined}
                      >
                        {user.image
                          ? null
                          : user.name
                              .split(/\s+/)
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase()}
                      </span>
                      <div>
                        <p className="font-semibold text-[#354239]">{user.name}</p>
                        <p className="mt-0.5 text-xs text-[#879289]">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-[#F1F4EF] px-2.5 py-1 text-xs font-medium capitalize text-[#59675D]">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#59675D]">{user.district}</td>
                  <td className="px-5 py-4 text-[#59675D]">{user.joined}</td>
                  <td className="px-5 py-4">
                    {user.role === "operator" ? (
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${user.verified ? "text-[#397246]" : "text-[#9A6C30]"}`}>
                        {user.verified ? <BadgeCheck size={15} /> : <Activity size={15} />}
                        {user.verified ? "Verified" : "Waiting review"}
                      </span>
                    ) : (
                      <span className="text-xs text-[#A2AAA3]">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    {user.role === "operator" ? (
                      <Button type="button" variant="outline" onClick={() => toggleVerified(user)} className="h-9 rounded-full border-[#DCE4D8] px-3 text-xs">
                        {user.verified ? "Unverify" : "Verify"}
                      </Button>
                    ) : (
                      <span className="text-xs text-[#A2AAA3]">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </TableFrame>
      </section>
    </div>
  );
}
