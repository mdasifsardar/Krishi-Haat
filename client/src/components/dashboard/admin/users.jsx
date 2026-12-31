"use client";

// Render role filters and operator verification actions for administrator accounts.
import { useEffect, useState } from "react";
import { Activity, BadgeCheck, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getAdminUsers,
  updateOperatorVerification,
} from "@/lib/actions/admin";
import { EmptyTableState, PageHeading, TableFrame } from "./shared";
import { TableRowsSkeleton } from "@/components/shared/loading-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState("");
  const [error, setError] = useState("");

  // Load users when the page opens and whenever the role filter changes.
  useEffect(() => {
    let isCurrentRequest = true;

    const loadUsers = async () => {
      try {
        const result = await getAdminUsers(roleFilter);
        if (!isCurrentRequest) return;

        setUsers(Array.isArray(result.users) ? result.users : []);
        setError("");
      } catch (fetchError) {
        if (isCurrentRequest) {
          setError(fetchError.message || "Could not load users.");
          toast.error(fetchError.message || "Could not load users.");
        }
      } finally {
        if (isCurrentRequest) setIsLoading(false);
      }
    };

    loadUsers();

    // Ignore this request if the page leaves or the selected role changes.
    return () => {
      isCurrentRequest = false;
    };
  }, [roleFilter]);

  const filteredUsers = users.filter((user) =>
    `${user.name || ""} ${user.email || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  // Save verification changes through the admin API and update the returned user.
  const toggleVerified = async (user) => {
    setUpdatingUserId(user._id);

    try {
      const result = await updateOperatorVerification(
        user._id,
        !user.isVerified,
      );

      setUsers((current) =>
        current.map((item) => (item._id === user._id ? result.user : item)),
      );
      toast.success(result.message || "Operator verification updated.");
    } catch (updateError) {
      toast.error(
        updateError.message || "Could not update operator verification.",
      );
    } finally {
      setUpdatingUserId("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Account management"
        title="Manage users"
        description="Review account details and manage verification for farmer operators."
      />

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E9EDE7] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="font-semibold text-[#26332B]">
            All accounts{" "}
            <span className="ml-1 text-xs font-normal text-[#879289]">
              {isLoading ? <Skeleton className="inline-block h-3 w-12 align-middle" /> : `${filteredUsers.length} shown`}
            </span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#879289]"
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search users"
                className="h-10 rounded-xl border-[#DCE4D8] pl-9 sm:w-52"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger
                aria-label="Filter users by role"
                className="h-10 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm text-[#354239] sm:w-40"
              >
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="operator">Operator</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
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
            {isLoading ? (
              <TableRowsSkeleton columns={6} />
            ) : error ? (
              <EmptyTableState columns={6} message={error} />
            ) : filteredUsers.length === 0 ? (
              <EmptyTableState columns={6} message="No users found." />
            ) : (
              filteredUsers.map((user) => (
                <tr
                  key={user._id || user.email}
                  className="border-b border-[#EEF1EC] last:border-0"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E6EFE2] bg-cover bg-center text-xs font-bold text-[#245B3A]"
                        style={
                          user.image
                            ? { backgroundImage: `url('${user.image}')` }
                            : undefined
                        }
                      >
                        {user.image
                          ? null
                          : (user.name || "?")
                              .split(/\s+/)
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase()}
                      </span>
                      <div>
                        <p className="font-semibold text-[#354239]">
                          {user.name || "Unnamed user"}
                        </p>
                        <p className="mt-0.5 text-xs text-[#879289]">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-[#F1F4EF] px-2.5 py-1 text-xs font-medium capitalize text-[#59675D]">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#59675D]">
                    {user.district || "—"}
                  </td>
                  <td className="px-5 py-4 text-[#59675D]">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="px-5 py-4">
                    {user.role === "operator" ? (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${user.isVerified ? "text-[#397246]" : "text-[#9A6C30]"}`}
                      >
                        {user.isVerified ? (
                          <BadgeCheck size={15} />
                        ) : (
                          <Activity size={15} />
                        )}
                        {user.isVerified ? "Verified" : "Waiting review"}
                      </span>
                    ) : (
                      <span className="text-xs text-[#A2AAA3]">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    {user.role === "operator" ? (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={updatingUserId === user._id}
                        onClick={() => toggleVerified(user)}
                        className="h-9 rounded-full border-[#DCE4D8] px-3 text-xs"
                      >
                        {updatingUserId === user._id
                          ? "Saving…"
                          : user.isVerified
                            ? "Unverify"
                            : "Verify"}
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
