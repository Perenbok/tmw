"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type AdminUser = {
  id: string;
  email: string;
  role: "owner" | "admin" | "editor";
  created_at: string;
};

export default function AdminUsersManager({ lang = "ru" }: { lang?: "ru" | "en" }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminUser["role"]>("editor");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setCurrentUserId(data.user.id);
    });
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    const { data, error } = await supabase
      .from("admin_users")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) {
      setMsg("Error: " + error.message);
    } else {
      setUsers((data as AdminUser[]) || []);
    }
    setLoading(false);
  }

  async function handleAddUser(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      setMsg("Password must be at least 6 characters.");
      return;
    }
    setSaving(true);
    setMsg("");

    try {
      // Регистрируем пользователя через Supabase Auth
      // Важно: чтобы текущая сессия админа не сбросилась, используется signUp
      const { data: currentSessionData } = await supabase.auth.getSession();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (error) throw error;
      if (!data.user) throw new Error("User was not created.");

      // Добавляем запись в таблицу ролей admin_users
      const { error: roleErr } = await supabase.from("admin_users").upsert({
        id: data.user.id,
        email: email.trim(),
        role,
      });
      if (roleErr) throw roleErr;

      // Восстанавливаем сессию текущего админа, если signUp её перезаписал
      if (currentSessionData.session) {
        await supabase.auth.setSession({
          access_token: currentSessionData.session.access_token,
          refresh_token: currentSessionData.session.refresh_token,
        });
      }

      setEmail("");
      setPassword("");
      setRole("editor");
      setMsg("User added! Check Supabase Authentication if email confirmation is enabled.");
      loadUsers();
    } catch (err: any) {
      setMsg("Error: " + (err.message || "Failed to add user"));
    } finally {
      setSaving(false);
    }
  }

  async function handleRoleChange(id: string, newRole: AdminUser["role"]) {
    const { error } = await supabase
      .from("admin_users")
      .update({ role: newRole })
      .eq("id", id);
    if (error) {
      setMsg("Error: " + error.message);
    } else {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role: newRole } : u)));
      setMsg("Role updated.");
    }
  }

  async function handleDeleteUser(u: AdminUser) {
    if (u.id === currentUserId) {
      setMsg("Error: You cannot delete your own account.");
      return;
    }
    if (!confirm(`Delete user "${u.email}"?`)) return;

    const { error } = await supabase.rpc("delete_admin_user", {
      target_user_id: u.id,
    });

    if (error) {
      setMsg("Error: " + error.message);
    } else {
      setMsg(`User ${u.email} deleted.`);
      loadUsers();
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Форма добавления */}
      <div className="lg:col-span-4 border border-carbon bg-white p-6 shadow-[4px_4px_0px_#141414] h-fit">
        <h2 className="font-display text-3xl uppercase mb-4">ADD USER</h2>
        <form onSubmit={handleAddUser} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block font-bold uppercase mb-1">EMAIL *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="manager@tampamobilewelding.com"
              className="w-full border border-carbon bg-concrete/20 p-2.5"
            />
          </div>
          <div>
            <label className="block font-bold uppercase mb-1">PASSWORD * (min 6)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-carbon bg-concrete/20 p-2.5"
            />
          </div>
          <div>
            <label className="block font-bold uppercase mb-1">ROLE</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AdminUser["role"])}
              className="w-full border border-carbon bg-concrete/20 p-2.5 uppercase"
            >
              <option value="editor">EDITOR</option>
              <option value="admin">ADMIN</option>
              <option value="owner">OWNER</option>
            </select>
          </div>
          <button
            disabled={saving}
            type="submit"
            className="w-full bg-acid hover:bg-carbon hover:text-acid text-carbon border border-carbon font-bold uppercase py-3 cursor-pointer disabled:opacity-50"
          >
            {saving ? "CREATING..." : "CREATE USER →"}
          </button>
          {msg && (
            <div className="p-2.5 border border-carbon bg-concrete/40 break-words">
              {msg}
            </div>
          )}
        </form>
      </div>

      {/* Список пользователей */}
      <div className="lg:col-span-8 border border-carbon bg-white p-6 shadow-[4px_4px_0px_#141414]">
        <h2 className="font-display text-3xl uppercase mb-4">
          ADMIN USERS ({users.length})
        </h2>
        {loading ? (
          <div className="font-mono text-xs">LOADING USERS...</div>
        ) : users.length === 0 ? (
          <div className="font-mono text-xs">NO USERS FOUND.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full font-mono text-xs border-collapse">
              <thead>
                <tr className="bg-concrete border-b border-carbon text-left uppercase">
                  <th className="p-3">EMAIL</th>
                  <th className="p-3">ROLE</th>
                  <th className="p-3">CREATED</th>
                  <th className="p-3 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-carbon/20">
                {users.map((u) => {
                  const isMe = u.id === currentUserId;
                  return (
                    <tr key={u.id}>
                      <td className="p-3 font-bold">
                        {u.email}{" "}
                        {isMe && (
                          <span className="ml-2 bg-acid border border-carbon px-1.5 py-0.5 text-[10px]">
                            YOU
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            handleRoleChange(u.id, e.target.value as AdminUser["role"])
                          }
                          className="border border-carbon bg-white p-1 uppercase"
                        >
                          <option value="editor">EDITOR</option>
                          <option value="admin">ADMIN</option>
                          <option value="owner">OWNER</option>
                        </select>
                      </td>
                      <td className="p-3 text-carbon/70">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-3 text-right">
                        {!isMe ? (
                          <button
                            onClick={() => handleDeleteUser(u)}
                            className="text-red-700 hover:bg-red-600 hover:text-white px-2.5 py-1 border border-red-700 cursor-pointer uppercase text-[10px]"
                          >
                            DELETE
                          </button>
                        ) : (
                          <span className="text-[10px] text-carbon/40 uppercase">
                            ACTIVE
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
