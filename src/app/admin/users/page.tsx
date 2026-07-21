"use client";

import { useEffect, useState } from "react";
import { PageHeader, Card } from "@/components/ui/Card";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import type { AdminUserDTO } from "@/types";

export default function AdminUsersPage() {
  const { push } = useToast();
  const [users, setUsers] = useState<AdminUserDTO[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/v1/admin/users");
    const json = await res.json();
    setUsers(json.users ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function setRole(id: string, role: "USER" | "ADMIN") {
    const prev = users;
    setUsers((cur) => cur.map((u) => (u.id === id ? { ...u, role } : u)));
    const res = await fetch(`/api/v1/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (!res.ok) {
      setUsers(prev);
      const json = await res.json();
      push(json.error ?? "Could not update role.", "error");
    } else {
      push("Role updated.", "success");
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this user permanently?")) return;
    const prev = users;
    setUsers((cur) => cur.filter((u) => u.id !== id));
    const res = await fetch(`/api/v1/admin/users/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setUsers(prev);
      const json = await res.json();
      push(json.error ?? "Could not delete user.", "error");
    } else {
      push("User deleted.", "success");
    }
  }

  return (
    <>
      <PageHeader title="Users" description="Manage roles and accounts." />
      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line dark:border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-panel text-xs uppercase tracking-wide text-inkc-soft dark:bg-panel-dark dark:text-white/50">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-line dark:border-white/10">
                  <td className="px-4 py-3 font-medium">{u.name ?? "—"}</td>
                  <td className="px-4 py-3 text-inkc-soft dark:text-white/60">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => setRole(u.id, e.target.value as "USER" | "ADMIN")}
                      className="rounded-lg border border-line bg-base px-2 py-1.5 text-sm dark:border-white/10 dark:bg-base-dark"
                      aria-label={`Role for ${u.email}`}
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-inkc-soft dark:text-white/60">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => remove(u.id)} className="text-sm font-semibold text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
