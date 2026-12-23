import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import {
  createUser,
  deleteUser,
  fetchUsers,
  updateUserRole,
} from "../api/users";
import { fetchTickets } from "../api/tickets";

const ROLE_OPTIONS = [
  { value: "user", label: "User" },
  { value: "leader", label: "Leader" },
  { value: "admin", label: "Admin" },
];

const ROLE_STYLES = {
  admin: "bg-violet-50 text-violet-700",
  leader: "bg-sky-50 text-sky-700",
  user: "bg-blue-50 text-brand-600",
};

const AVATAR_PALETTE = [
  "bg-brand-600",
  "bg-sky-600",
  "bg-emerald-600",
  "bg-amber-600",
  "bg-rose-500",
  "bg-indigo-600",
];

const PAGE_SIZE = 10;

const INITIAL_FILTERS = {
  role: "All Roles",
  dateRange: "All time",
};

function formatRoleLabel(role) {
  if (!role) return "User";
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function getInitials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getAvatarColor(name) {
  if (!name) return "bg-slate-400";
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash + name.charCodeAt(i)) % AVATAR_PALETTE.length;
  }
  return AVATAR_PALETTE[hash];
}

function formatDateParts(value) {
  if (!value) return { date: "—", time: "" };
  const dateObj = new Date(value);
  if (Number.isNaN(dateObj.getTime())) return { date: String(value), time: "" };
  return {
    date: dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    time: dateObj.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

function AddUserModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    if (form.name.trim().length < 2) {
      setFormError("Name must be at least 2 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }

    setSaving(true);
    try {
      const data = await createUser({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
      });
      onCreated(data.user);
    } catch (err) {
      setFormError(err.message || "Could not create user.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-user-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2
            id="add-user-modal-title"
            className="text-lg font-bold text-slate-900"
          >
            Add New User
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <Alert type="error">{formError}</Alert>

          <div>
            <label
              htmlFor="new-user-name"
              className="block text-xs font-semibold text-slate-700"
            >
              Full Name
            </label>
            <input
              id="new-user-name"
              type="text"
              required
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="e.g. Sarah Khan"
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="new-user-email"
              className="block text-xs font-semibold text-slate-700"
            >
              Email Address
            </label>
            <input
              id="new-user-email"
              type="email"
              required
              value={form.email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, email: e.target.value }))
              }
              placeholder="you@company.com"
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none"
            />
          </div>

          <PasswordInput
            id="new-user-password"
            label="Temporary Password"
            value={form.password}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, password: e.target.value }))
            }
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
          />

          <div>
            <label
              htmlFor="new-user-role"
              className="block text-xs font-semibold text-slate-700"
            >
              Role
            </label>
            <select
              id="new-user-role"
              value={form.role}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, role: e.target.value }))
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-800 focus:border-brand-600 focus:outline-none"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Creating..." : "Create User"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { search = "" } = useOutletContext() ?? {};

  const [users, setUsers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [activeTab, setActiveTab] = useState("All");
  const [sortBy, setSortBy] = useState("nameAsc");
  const [draftFilters, setDraftFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(() => ({
    ...INITIAL_FILTERS,
    cutoffTimestamp: Date.now(),
  }));
  const [referenceTimestamp, setReferenceTimestamp] = useState(() =>
    Date.now()
  );
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [updatingRoleId, setUpdatingRoleId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setLoading(true);
      setErrorMessage("");
      try {
        const [usersData, ticketsData] = await Promise.all([
          fetchUsers(),
          fetchTickets().catch(() => ({ tickets: [] })),
        ]);
        if (!ignore) {
          setUsers(usersData.users ?? []);
          setTickets(ticketsData.tickets ?? []);
          setReferenceTimestamp(Date.now());
        }
      } catch (err) {
        if (!ignore) {
          setErrorMessage(err.message || "Failed to load users.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const ticketCountByUserId = useMemo(() => {
    const counts = new Map();
    users.forEach((member) => {
      const normalizedName = member.name?.trim().toLowerCase();
      const count = tickets.filter(
        (t) =>
          t.created_by === member.id ||
          (normalizedName &&
            t.assigned_to?.trim().toLowerCase() === normalizedName)
      ).length;
      counts.set(member.id, count);
    });
    return counts;
  }, [users, tickets]);

  const counts = useMemo(() => {
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    return {
      All: users.length,
      Admins: users.filter((u) => u.role === "admin").length,
      Leaders: users.filter((u) => u.role === "leader").length,
      Users: users.filter((u) => u.role === "user").length,
      NewRecent: users.filter((u) => {
        const createdTime = new Date(u.created_at).getTime();
        return (
          !Number.isNaN(createdTime) &&
          referenceTimestamp - createdTime <= thirtyDaysMs
        );
      }).length,
    };
  }, [users, referenceTimestamp]);

  const tabs = [
    { id: "All", label: "All", count: counts.All },
    { id: "Admins", label: "Admins", count: counts.Admins },
    { id: "Leaders", label: "Leaders", count: counts.Leaders },
    { id: "Users", label: "Users", count: counts.Users },
  ];

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = users.filter((member) => {
      if (activeTab === "Admins" && member.role !== "admin") return false;
      if (activeTab === "Leaders" && member.role !== "leader") return false;
      if (activeTab === "Users" && member.role !== "user") return false;

      if (
        appliedFilters.role !== "All Roles" &&
        member.role !== appliedFilters.role.toLowerCase()
      ) {
        return false;
      }

      if (appliedFilters.dateRange !== "All time") {
        const createdTime = new Date(member.created_at).getTime();
        const days = appliedFilters.dateRange === "Last 7 days" ? 7 : 30;
        if (
          Number.isNaN(createdTime) ||
          appliedFilters.cutoffTimestamp - createdTime >
            days * 24 * 60 * 60 * 1000
        ) {
          return false;
        }
      }

      if (q) {
        const haystack = `${member.name || ""} ${member.email || ""} ${member.role || ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "nameAsc") {
        return (a.name || "").localeCompare(b.name || "");
      }
      if (sortBy === "newest") {
        return new Date(b.created_at) - new Date(a.created_at);
      }
      if (sortBy === "oldest") {
        return new Date(a.created_at) - new Date(b.created_at);
      }
      if (sortBy === "mostTickets") {
        return (
          (ticketCountByUserId.get(b.id) ?? 0) -
          (ticketCountByUserId.get(a.id) ?? 0)
        );
      }
      return 0;
    });
  }, [users, activeTab, appliedFilters, search, sortBy, ticketCountByUserId]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageUsers = filteredUsers.slice(startIndex, startIndex + PAGE_SIZE);

  const selectablePageIds = pageUsers
    .filter((u) => u.id !== currentUser?.id)
    .map((u) => u.id);
  const allOnPageSelected =
    selectablePageIds.length > 0 &&
    selectablePageIds.every((id) => selectedIds.includes(id));

  function handleTabChange(tabId) {
    setActiveTab(tabId);
    setPage(1);
    setSelectedIds([]);
  }

  function handleApplyFilters(e) {
    e.preventDefault();
    setAppliedFilters({ ...draftFilters, cutoffTimestamp: Date.now() });
    setPage(1);
    setSelectedIds([]);
  }

  function handleResetFilters() {
    setDraftFilters(INITIAL_FILTERS);
    setAppliedFilters({ ...INITIAL_FILTERS, cutoffTimestamp: Date.now() });
    setPage(1);
    setSelectedIds([]);
  }

  function toggleRow(id) {
    if (id === currentUser?.id) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleSelectAll() {
    if (allOnPageSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !selectablePageIds.includes(id))
      );
    } else {
      setSelectedIds((prev) =>
        Array.from(new Set([...prev, ...selectablePageIds]))
      );
    }
  }

  async function handleRoleChange(member, nextRole) {
    if (nextRole === member.role) return;
    setErrorMessage("");
    setSuccessMessage("");
    setUpdatingRoleId(member.id);
    try {
      const data = await updateUserRole(member.id, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === member.id ? data.user : u))
      );
      setSuccessMessage(
        `Updated ${member.name}'s role to ${formatRoleLabel(nextRole)}.`
      );
    } catch (err) {
      setErrorMessage(err.message || "Could not update user role.");
    } finally {
      setUpdatingRoleId(null);
    }
  }

  async function handleBulkRoleChange(nextRole) {
    if (!nextRole || selectedIds.length === 0) return;
    setErrorMessage("");
    setSuccessMessage("");

    const targetIds = selectedIds.filter((id) => id !== currentUser?.id);
    if (targetIds.length === 0) return;

    try {
      const results = await Promise.all(
        targetIds.map((id) => updateUserRole(id, nextRole))
      );
      const updatedMap = new Map(results.map((r) => [r.user.id, r.user]));
      setUsers((prev) => prev.map((u) => updatedMap.get(u.id) || u));
      setSelectedIds([]);
      setSuccessMessage(
        `Updated ${results.length} user(s) to ${formatRoleLabel(nextRole)}.`
      );
    } catch (err) {
      setErrorMessage(err.message || "Bulk role update failed.");
    }
  }

  function handleUserCreated(createdUser) {
    setUsers((prev) => [createdUser, ...prev]);
    setShowAddModal(false);
    setSuccessMessage(`Added ${createdUser.name} (${formatRoleLabel(createdUser.role)}).`);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await deleteUser(deleteTarget.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
      setSuccessMessage(`Deleted user ${deleteTarget.name}.`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorMessage(err.message || "Could not delete user.");
    } finally {
      setDeleting(false);
    }
  }

  const summaryCards = [
    {
      label: "Total Users",
      value: counts.All,
      badgeClass: "bg-brand-50 text-brand-600",
    },
    {
      label: "Admins",
      value: counts.Admins,
      badgeClass: "bg-violet-50 text-violet-600",
    },
    {
      label: "Leaders",
      value: counts.Leaders,
      badgeClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "New (Last 30d)",
      value: counts.NewRecent,
      badgeClass: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-xs">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Users
            </h1>
            <p className="text-xs text-slate-500">
              Manage team members, roles and access in one place.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setErrorMessage("");
            setSuccessMessage("");
            setShowAddModal(true);
          }}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-brand-700"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <line x1="19" x2="19" y1="8" y2="14" />
            <line x1="22" x2="16" y1="11" y2="11" />
          </svg>
          <span>Add New User</span>
        </button>
      </div>

      <Alert type="error">{errorMessage}</Alert>
      <Alert type="success">{successMessage}</Alert>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Role Tabs + Users Table */}
        <div className="space-y-3 xl:col-span-9">
          {/* Role Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "border-brand-600 bg-white text-slate-900 shadow-2xs"
                      : "border-slate-200 bg-white/70 text-slate-600 hover:bg-white"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Table Card */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
              <select
                aria-label="Bulk Actions"
                value=""
                disabled={selectedIds.length === 0}
                onChange={(e) => handleBulkRoleChange(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 focus:border-brand-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="">
                  {selectedIds.length > 0
                    ? `Bulk Actions (${selectedIds.length})`
                    : "Bulk Actions"}
                </option>
                <option value="user">Set Role: User</option>
                <option value="leader">Set Role: Leader</option>
                <option value="admin">Set Role: Admin</option>
              </select>

              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span>Sort by:</span>
                <select
                  aria-label="Sort users"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="cursor-pointer bg-transparent font-semibold text-slate-800 focus:outline-none"
                >
                  <option value="nameAsc">Name (A-Z)</option>
                  <option value="newest">Newest Joined</option>
                  <option value="oldest">Oldest Joined</option>
                  <option value="mostTickets">Most Tickets</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={allOnPageSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all users on this page"
                        className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      />
                    </th>
                    <th className="py-3 pr-3">User</th>
                    <th className="py-3 pr-3">Role</th>
                    <th className="py-3 pr-3">Tickets</th>
                    <th className="py-3 pr-3">Joined</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading && (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-12 text-center text-xs text-slate-500"
                      >
                        Loading users...
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    pageUsers.map((member) => {
                      const isSelf = member.id === currentUser?.id;
                      const isSelected = selectedIds.includes(member.id);
                      const initials = getInitials(member.name);
                      const avatarColor = getAvatarColor(member.name);
                      const joined = formatDateParts(member.created_at);
                      const ticketTotal = ticketCountByUserId.get(member.id) ?? 0;

                      return (
                        <tr
                          key={member.id}
                          className={`transition-colors hover:bg-slate-50/70 ${
                            isSelected ? "bg-brand-50/30" : ""
                          }`}
                        >
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              disabled={isSelf}
                              onChange={() => toggleRow(member.id)}
                              aria-label={`Select ${member.name}`}
                              className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40"
                            />
                          </td>
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-3">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${avatarColor}`}
                              >
                                {initials}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-slate-900">
                                  {member.name}
                                  {isSelf && (
                                    <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                                      You
                                    </span>
                                  )}
                                </p>
                                <p className="truncate text-[11px] text-slate-500">
                                  {member.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                ROLE_STYLES[member.role] || ROLE_STYLES.user
                              }`}
                            >
                              {formatRoleLabel(member.role)}
                            </span>
                          </td>
                          <td className="py-3 pr-3 font-semibold whitespace-nowrap text-slate-700">
                            {ticketTotal}
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap text-slate-600">
                            <p>{joined.date}</p>
                            <p className="text-[10px] text-slate-400">
                              {joined.time}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <select
                                aria-label={`Role for ${member.name}`}
                                value={member.role}
                                disabled={isSelf || updatingRoleId === member.id}
                                onChange={(e) =>
                                  handleRoleChange(member, e.target.value)
                                }
                                title={
                                  isSelf
                                    ? "You cannot change your own admin role"
                                    : "Change role"
                                }
                                className="h-7 cursor-pointer rounded-md border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-700 focus:border-brand-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {ROLE_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() => setDeleteTarget(member)}
                                title={
                                  isSelf
                                    ? "You cannot delete your own account"
                                    : `Delete ${member.name}`
                                }
                                className="cursor-pointer rounded-md border border-rose-200 px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                  {!loading && pageUsers.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-12 text-center text-xs text-slate-500"
                      >
                        {users.length === 0
                          ? "No users found."
                          : "No users match your current filters."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
              <span>
                Showing {filteredUsers.length === 0 ? 0 : startIndex + 1} -{" "}
                {Math.min(startIndex + PAGE_SIZE, filteredUsers.length)} of{" "}
                {filteredUsers.length} users
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  &lsaquo;
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-xs font-semibold ${
                        num === currentPage
                          ? "bg-brand-600 text-white"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {num}
                    </button>
                  )
                )}
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  &rsaquo;
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: User Summary + Filter Users */}
        <aside className="space-y-5 xl:col-span-3">
          {/* User Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">User Summary</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {summaryCards.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.badgeClass}`}
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-current" />
                    </span>
                    <div>
                      <p className="text-[11px] text-slate-500">{item.label}</p>
                      <p className="text-lg font-bold text-slate-900">
                        {item.value}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Filter Users */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Filter Users</h2>
              <button
                type="button"
                onClick={handleResetFilters}
                className="cursor-pointer text-[11px] font-medium text-brand-600 hover:text-brand-700"
              >
                Reset
              </button>
            </div>

            <form onSubmit={handleApplyFilters} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Role
                </label>
                <select
                  value={draftFilters.role}
                  onChange={(e) =>
                    setDraftFilters((prev) => ({
                      ...prev,
                      role: e.target.value,
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-brand-600 focus:outline-none"
                >
                  <option>All Roles</option>
                  <option>Admin</option>
                  <option>Leader</option>
                  <option>User</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Date Joined
                </label>
                <select
                  value={draftFilters.dateRange}
                  onChange={(e) =>
                    setDraftFilters((prev) => ({
                      ...prev,
                      dateRange: e.target.value,
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-brand-600 focus:outline-none"
                >
                  <option>All time</option>
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                </select>
              </div>

              <button
                type="submit"
                className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50/40 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-50"
              >
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <span>Apply Filters</span>
              </button>
            </form>
          </section>
        </aside>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <AddUserModal
          onClose={() => setShowAddModal(false)}
          onCreated={handleUserCreated}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-modal-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2
              id="delete-user-modal-title"
              className="text-base font-bold text-slate-900"
            >
              Delete {deleteTarget.name}?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              This will permanently remove {deleteTarget.email} from DeskFlow.
              Existing tickets created by this user will remain unassigned to an
              author.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
