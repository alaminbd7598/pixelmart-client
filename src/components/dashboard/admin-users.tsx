"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar, StatusBadge } from "@/components/ui/misc";
import { ConfirmModal, Modal } from "@/components/ui/modal";
import { api, errorText } from "@/lib/api";
import { money, shortDate } from "@/lib/format";
import type { Profile, Role } from "@/lib/types";
import { asOptions, DataTable, Details, FilterSelect, LoadError, PageTitle, TableSearch, useTable } from "./parts";

type Row = Pick<Profile, "_id" | "name" | "email" | "image" | "role" | "status" | "createdAt">;
type Change = { user: Row; kind: "role"; value: Role } | { user: Row; kind: "status"; value: Profile["status"] };

export function AdminUsers() {
  const client = useQueryClient();
  const table = useTable<Row>("users", "/admin/users");
  const [viewing, setViewing] = useState<string | null>(null);
  const [change, setChange] = useState<Change | null>(null);
  const save = useMutation({
    mutationFn: ({ user, kind, value }: Change) =>
      api(`/admin/users/${user._id}/${kind}`, { method: "PATCH", body: { [kind]: value } }),
    onSuccess: (_data, { kind, value }) => {
      toast.success(kind === "role" ? `Role changed to ${value}` : value === "blocked" ? "User blocked" : "User unblocked");
      setChange(null);
      for (const key of ["users", "stats"]) void client.invalidateQueries({ queryKey: [key] });
    },
    onError: (error) => toast.error(errorText(error)),
  });
  return (
    <>
      <PageTitle title="Users" text="Change roles and block accounts. The last active Admin is protected." />
      <DataTable
        table={table}
        noun="users"
        empty="No users match."
        toolbar={
          <>
            <TableSearch label="Search by name or email" value={table.filters.search ?? ""} onSearch={(value) => table.setFilter("search", value)} />
            <FilterSelect label="All roles" value={table.filters.role ?? ""} options={asOptions(["buyer", "seller", "admin"])} onChange={(value) => table.setFilter("role", value)} />
            <FilterSelect label="All statuses" value={table.filters.status ?? ""} options={asOptions(["active", "blocked"])} onChange={(value) => table.setFilter("status", value)} />
          </>
        }
        columns={[
          {
            head: "Name",
            cell: (user) => (
              <span className="flex items-center gap-3 whitespace-nowrap font-semibold">
                <Avatar name={user.name} image={user.image} className="size-9 text-xs" />
                {user.name}
              </span>
            ),
          },
          { head: "Email", cell: (user) => user.email },
          {
            head: "Role",
            cell: (user) => (
              <select
                className="select select-sm w-28"
                aria-label={`Role of ${user.name}`}
                value={user.role}
                onChange={(event) => setChange({ user, kind: "role", value: event.target.value as Role })}
              >
                <option value="buyer">Buyer</option>
                <option value="seller">Seller</option>
                <option value="admin">Admin</option>
              </select>
            ),
          },
          { head: "Status", cell: (user) => <StatusBadge status={user.status} /> },
          { head: "Registered", cell: (user) => <span className="whitespace-nowrap">{shortDate(user.createdAt)}</span> },
          {
            head: "Actions",
            cell: (user) => (
              <div className="flex gap-1">
                <button type="button" className="btn btn-outline btn-xs" onClick={() => setViewing(user._id)}>View details</button>
                <button
                  type="button"
                  className={`btn btn-ghost btn-xs ${user.status === "active" ? "text-error" : "text-success"}`}
                  onClick={() => setChange({ user, kind: "status", value: user.status === "active" ? "blocked" : "active" })}
                >
                  {user.status === "active" ? "Block" : "Unblock"}
                </button>
              </div>
            ),
          },
        ]}
      />
      {viewing && <UserModal id={viewing} onClose={() => setViewing(null)} />}
      {change && (
        <ConfirmModal
          title={change.kind === "role" ? `Make ${change.user.name} ${change.value === "admin" ? "an" : "a"} ${change.value}?` : `${change.value === "blocked" ? "Block" : "Unblock"} ${change.user.name}?`}
          text={
            change.kind === "role"
              ? "The new role works at once. A Seller who loses the role also has their products hidden from the shop."
              : change.value === "blocked"
                ? "They are logged out and cannot buy, sell, upload or open a dashboard. Their products are hidden until you unblock them."
                : "They can log in, buy and sell again."
          }
          action={change.kind === "role" ? "Change role" : change.value === "blocked" ? "Block user" : "Unblock user"}
          danger={change.value === "blocked"}
          busy={save.isPending}
          onConfirm={() => save.mutate(change)}
          onClose={() => setChange(null)}
        />
      )}
    </>
  );
}

function UserModal({ id, onClose }: { id: string; onClose: () => void }) {
  const user = useQuery({
    queryKey: ["user", id],
    queryFn: () => api<Profile & { stats: { orders: number; spent: number; products: number; reviews: number } }>(`/admin/users/${id}`),
    staleTime: 0,
  });
  return (
    <Modal title="User details" onClose={onClose}>
      {user.isError && <LoadError error={user.error} retry={() => user.refetch()} />}
      {user.isPending && <div className="skeleton h-72 w-full" />}
      {user.data && (
        <>
          <div className="mb-4 flex items-center gap-4">
            <Avatar name={user.data.name} image={user.data.image} className="size-16 text-lg" />
            <div className="min-w-0">
              <p className="text-lg font-bold">{user.data.name}</p>
              <p className="muted break-all">{user.data.email}</p>
            </div>
          </div>
          <Details
            rows={[
              ["Role", <span key="role" className="capitalize">{user.data.role}</span>],
              ["Status", <StatusBadge key="status" status={user.data.status} />],
              ["Registered", shortDate(user.data.createdAt)],
              ["Phone", user.data.phone || "Not given"],
              ["Bio", user.data.bio || "Not given"],
              ...(user.data.storeName ? ([["Store", user.data.storeName]] as [string, string][]) : []),
              ["Paid orders", `${user.data.stats.orders} (${money(user.data.stats.spent)})`],
              ["Products", user.data.stats.products],
              ["Reviews", user.data.stats.reviews],
            ]}
          />
        </>
      )}
    </Modal>
  );
}
