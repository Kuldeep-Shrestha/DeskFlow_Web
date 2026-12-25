import { useEffect, useMemo, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import {
  bulkUpdateTicketStatus,
  createTicket,
  deleteTicket,
  fetchTickets,
  updateTicket,
} from "../api/tickets";
import { fetchUsers } from "../api/users";

const CATEGORIES = [
  "General",
  "Account & Login",
  "Technical Issue",
  "Billing",
  "Feature Request",
];

const PRIORITY_STYLES = {
  High: "bg-rose-50 text-rose-600",
  Medium: "bg-amber-50 text-amber-700",
  Low: "bg-emerald-50 text-emerald-700",
};

const STATUS_STYLES = {
  Open: "bg-blue-50 text-brand-600",
  "In Progress": "bg-sky-50 text-sky-700",
  Resolved: "bg-emerald-50 text-emerald-700",
  Closed: "bg-slate-100 text-slate-600",
};

const AVATAR_PALETTE = [
  "bg-brand-600",
  "bg-sky-600",
  "bg-brand-700",
  "bg-blue-600",
  "bg-indigo-600",
];

const PRIORITY_WEIGHT = { High: 3, Medium: 2, Low: 1 };
const PAGE_SIZE = 10;
const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const ALLOWED_ATTACHMENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

function formatFileSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTicketCode(id) {
  return `#TKT-${String(id).padStart(3, "0")}`;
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

function getInitials(name) {
  if (!name || name === "Unassigned") return "";
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getAvatarColor(name) {
  if (!name || name === "Unassigned") return "bg-slate-200";
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash + name.charCodeAt(i)) % AVATAR_PALETTE.length;
  }
  return AVATAR_PALETTE[hash];
}

function TicketFormModal({ ticket, isAdmin, leaders = [], onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    subject: ticket?.subject || "",
    description: ticket?.description || "",
    category: ticket?.category || "General",
    priority: ticket?.priority || "Medium",
    status: ticket?.status || "Open",
    assigned_to: ticket?.assigned_to || "Unassigned",
    attachment_name: ticket?.attachment_name || null,
    attachment_data: ticket?.attachment_data || null,
    attachmentFile: null,
    removeAttachment: false,
  }));
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleFileChange(e) {
    setFormError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_ATTACHMENT_TYPES.has(file.type)) {
      setFormError(
        "Only PNG, JPG, WebP, GIF images or PDF documents are supported."
      );
      e.target.value = "";
      return;
    }

    if (file.size > MAX_ATTACHMENT_BYTES) {
      setFormError("Attachment size must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    setForm((prev) => ({
      ...prev,
      attachment_name: file.name,
      attachmentFile: file,
      removeAttachment: false,
    }));
  }

  function handleRemoveAttachment() {
    setForm((prev) => ({
      ...prev,
      attachment_name: null,
      attachment_data: null,
      attachmentFile: null,
      removeAttachment: Boolean(ticket?.attachment_name),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    if (form.subject.trim().length < 3) {
      setFormError("Subject must be at least 3 characters.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        subject: form.subject.trim(),
        description: form.description.trim(),
        category: form.category,
        priority: form.priority,
        ...(form.attachmentFile ? { attachmentFile: form.attachmentFile } : {}),
        ...(form.removeAttachment ? { removeAttachment: true } : {}),
        ...(isAdmin
          ? {
              status: form.status,
              assigned_to: form.assigned_to.trim() || "Unassigned",
            }
          : {}),
      };

      if (ticket) {
        const data = await updateTicket(ticket.id, payload);
        onSaved(data.ticket, true);
      } else {
        const data = await createTicket(payload);
        onSaved(data.ticket, false);
      }
    } catch (err) {
      setFormError(err.message || "Could not save ticket.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2
            id="ticket-modal-title"
            className="text-lg font-bold text-slate-900"
          >
            {ticket
              ? `Edit Ticket ${formatTicketCode(ticket.id)}`
              : "Create New Ticket"}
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
              htmlFor="ticket-subject"
              className="block text-xs font-semibold text-slate-700"
            >
              Subject
            </label>
            <input
              id="ticket-subject"
              type="text"
              required
              value={form.subject}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, subject: e.target.value }))
              }
              placeholder="Brief summary of the issue"
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="ticket-description"
              className="block text-xs font-semibold text-slate-700"
            >
              Description
            </label>
            <textarea
              id="ticket-description"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Add helpful context or steps to reproduce..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ticket-category"
                className="block text-xs font-semibold text-slate-700"
              >
                Category
              </label>
              <select
                id="ticket-category"
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value }))
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-800 focus:border-brand-600 focus:outline-none"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ticket-priority"
                className="block text-xs font-semibold text-slate-700"
              >
                Priority
              </label>
              <select
                id="ticket-priority"
                value={form.priority}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, priority: e.target.value }))
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-800 focus:border-brand-600 focus:outline-none"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ticket-status"
                className="block text-xs font-semibold text-slate-700"
              >
                Status{" "}
                {!isAdmin && (
                  <span className="font-normal text-slate-400">
                    (Admin only)
                  </span>
                )}
              </label>
              <select
                id="ticket-status"
                value={form.status}
                disabled={!isAdmin}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value }))
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-800 focus:border-brand-600 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="ticket-assignee"
                className="block text-xs font-semibold text-slate-700"
              >
                Assigned To{" "}
                {!isAdmin && (
                  <span className="font-normal text-slate-400">
                    (Admin only)
                  </span>
                )}
              </label>
              {isAdmin ? (
                <>
                  <select
                    id="ticket-assignee"
                    value={form.assigned_to}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        assigned_to: e.target.value,
                      }))
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-800 focus:border-brand-600 focus:outline-none"
                  >
                    <option value="Unassigned">Unassigned</option>
                    {leaders.map((leader) => (
                      <option key={leader.id} value={leader.name}>
                        {leader.name}
                      </option>
                    ))}
                    {form.assigned_to !== "Unassigned" &&
                      !leaders.some((l) => l.name === form.assigned_to) && (
                        <option value={form.assigned_to}>
                          {form.assigned_to}
                        </option>
                      )}
                  </select>
                  {leaders.length === 0 && (
                    <p className="mt-1 text-[11px] text-slate-400">
                      No leaders available yet. Promote a user to leader to
                      assign tickets.
                    </p>
                  )}
                </>
              ) : (
                <input
                  id="ticket-assignee"
                  type="text"
                  value={form.assigned_to}
                  disabled
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                />
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="ticket-attachment"
              className="block text-xs font-semibold text-slate-700"
            >
              Attachment{" "}
              <span className="font-normal text-slate-400">
                (Optional · PNG, JPG, WebP, GIF, or PDF, max 5 MB)
              </span>
            </label>

            {form.attachment_name ? (
              <div className="mt-1.5 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-700">
                    {form.attachment_name}
                    {form.attachmentFile && (
                      <span className="ml-1.5 font-normal text-slate-400">
                        ({formatFileSize(form.attachmentFile.size)})
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {form.attachment_data && !form.attachmentFile && (
                    <a
                      href={form.attachment_data}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-brand-600 hover:underline"
                    >
                      Open
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleRemoveAttachment}
                    className="cursor-pointer font-semibold text-rose-600 hover:text-rose-700"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <input
                id="ticket-attachment"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,.pdf"
                onChange={handleFileChange}
                className="mt-1.5 block w-full cursor-pointer rounded-lg border border-dashed border-slate-300 bg-slate-50/50 px-3 py-2 text-xs text-slate-600 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
              />
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : ticket
                  ? "Save Changes"
                  : "Create Ticket"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Tickets() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { search = "" } = useOutletContext() ?? {};
  const [searchParams, setSearchParams] = useSearchParams();

  const [tickets, setTickets] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [activeTab, setActiveTab] = useState("All");
  const [sortBy, setSortBy] = useState("lastUpdated");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);

  const [draftFilters, setDraftFilters] = useState({
    status: "All Statuses",
    priority: "All Priorities",
    assignee: "All Assignees",
    dateRange: "All time",
  });
  const [appliedFilters, setAppliedFilters] = useState(() => ({
    status: "All Statuses",
    priority: "All Priorities",
    assignee: "All Assignees",
    dateRange: "All time",
    cutoffTimestamp: Date.now(),
  }));

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const isNewQueryOpen = searchParams.get("new") === "1";
  const isModalVisible = modalOpen || isNewQueryOpen;
  const activeEditingTicket = isNewQueryOpen ? null : editingTicket;

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function loadTickets() {
      setLoading(true);
      setErrorMessage("");
      try {
        const data = await fetchTickets();
        if (!ignore) {
          setTickets(data.tickets ?? []);
        }
      } catch (err) {
        if (!ignore) {
          setErrorMessage(err.message || "Failed to load tickets");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }
    loadTickets();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    let ignore = false;
    async function loadLeaders() {
      try {
        const data = await fetchUsers();
        if (!ignore) {
          setLeaders(
            (data.users ?? []).filter((account) => account.role === "leader")
          );
        }
      } catch {
        if (!ignore) {
          setLeaders([]);
        }
      }
    }
    loadLeaders();
    return () => {
      ignore = true;
    };
  }, [isAdmin]);

  const counts = useMemo(() => {
    const summary = {
      All: tickets.length,
      Open: 0,
      "In Progress": 0,
      Resolved: 0,
      Closed: 0,
    };
    tickets.forEach((t) => {
      if (summary[t.status] !== undefined) {
        summary[t.status] += 1;
      }
    });
    return summary;
  }, [tickets]);

  const assignees = useMemo(() => {
    const names = new Set(tickets.map((t) => t.assigned_to || "Unassigned"));
    if (isAdmin) {
      leaders.forEach((leader) => names.add(leader.name));
    }
    return ["All Assignees", ...Array.from(names)];
  }, [tickets, isAdmin, leaders]);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = tickets.filter((ticket) => {
      if (activeTab !== "All" && ticket.status !== activeTab) return false;
      if (
        appliedFilters.status !== "All Statuses" &&
        ticket.status !== appliedFilters.status
      ) {
        return false;
      }
      if (
        appliedFilters.priority !== "All Priorities" &&
        ticket.priority !== appliedFilters.priority
      ) {
        return false;
      }
      if (
        appliedFilters.assignee !== "All Assignees" &&
        (ticket.assigned_to || "Unassigned") !== appliedFilters.assignee
      ) {
        return false;
      }
      if (appliedFilters.dateRange !== "All time" && ticket.created_at) {
        const createdMs = new Date(ticket.created_at).getTime();
        const days = appliedFilters.dateRange === "Last 7 days" ? 7 : 30;
        if (
          appliedFilters.cutoffTimestamp - createdMs >
          days * 24 * 60 * 60 * 1000
        ) {
          return false;
        }
      }
      if (q) {
        const code = formatTicketCode(ticket.id).toLowerCase();
        const matches =
          code.includes(q) ||
          ticket.subject.toLowerCase().includes(q) ||
          (ticket.category || "").toLowerCase().includes(q) ||
          (ticket.description || "").toLowerCase().includes(q) ||
          (ticket.assigned_to || "").toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "priority") {
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }
      if (sortBy === "createdAt") {
        return new Date(b.created_at) - new Date(a.created_at);
      }
      return new Date(b.updated_at) - new Date(a.updated_at);
    });
  }, [tickets, activeTab, appliedFilters, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageTickets = filteredTickets.slice(startIndex, startIndex + PAGE_SIZE);

  const allOnPageSelected =
    pageTickets.length > 0 &&
    pageTickets.every((ticket) => selectedIds.includes(ticket.id));

  function closeModal() {
    setModalOpen(false);
    setEditingTicket(null);
    if (isNewQueryOpen) {
      const next = new URLSearchParams(searchParams);
      next.delete("new");
      setSearchParams(next, { replace: true });
    }
  }

  function openCreateModal() {
    setEditingTicket(null);
    setModalOpen(true);
  }

  function openEditModal(ticket) {
    if (isNewQueryOpen) {
      const next = new URLSearchParams(searchParams);
      next.delete("new");
      setSearchParams(next, { replace: true });
    }
    setEditingTicket(ticket);
    setModalOpen(true);
  }

  function handleTicketSaved(savedTicket, isEdit) {
    setErrorMessage("");
    if (isEdit) {
      setTickets((prev) =>
        prev.map((item) => (item.id === savedTicket.id ? savedTicket : item))
      );
      setSuccessMessage(
        `Updated ${formatTicketCode(savedTicket.id)} successfully.`
      );
    } else {
      setTickets((prev) => [savedTicket, ...prev]);
      setSuccessMessage(
        `Created ${formatTicketCode(savedTicket.id)} successfully.`
      );
    }
    closeModal();
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await deleteTicket(deleteTarget.id);
      setTickets((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
      setSuccessMessage(
        `Deleted ${formatTicketCode(deleteTarget.id)} successfully.`
      );
      setDeleteTarget(null);
    } catch (err) {
      setErrorMessage(err.message || "Could not delete ticket.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  function toggleSelectAll() {
    if (allOnPageSelected) {
      const pageIdSet = new Set(pageTickets.map((t) => t.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIdSet.has(id)));
    } else {
      const next = new Set(selectedIds);
      pageTickets.forEach((t) => next.add(t.id));
      setSelectedIds(Array.from(next));
    }
  }

  function toggleRow(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleBulkStatusChange(nextStatus) {
    if (!nextStatus || selectedIds.length === 0) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const data = await bulkUpdateTicketStatus(selectedIds, nextStatus);
      setTickets(data.tickets ?? []);
      setSuccessMessage(
        `Updated ${selectedIds.length} ticket(s) to ${nextStatus}.`
      );
      setSelectedIds([]);
    } catch (err) {
      setErrorMessage(err.message || "Failed to update selected tickets.");
    }
  }

  function handleApplyFilters(e) {
    e.preventDefault();
    setAppliedFilters({ ...draftFilters, cutoffTimestamp: Date.now() });
    setPage(1);
  }

  function handleResetFilters() {
    const reset = {
      status: "All Statuses",
      priority: "All Priorities",
      assignee: "All Assignees",
      dateRange: "All time",
    };
    setDraftFilters(reset);
    setAppliedFilters({ ...reset, cutoffTimestamp: Date.now() });
    setActiveTab("All");
    setPage(1);
  }

  function handleTabChange(tab) {
    setActiveTab(tab);
    setPage(1);
  }

  const tabs = ["All", "Open", "In Progress", "Resolved", "Closed"];

  const summaryCards = [
    {
      label: "Total Tickets",
      value: counts.All,
      badgeClass: "bg-brand-50 text-brand-600",
    },
    {
      label: "Open Tickets",
      value: counts.Open,
      badgeClass: "bg-blue-50 text-brand-600",
    },
    {
      label: "Resolved Tickets",
      value: counts.Resolved,
      badgeClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Closed Tickets",
      value: counts.Closed,
      badgeClass: "bg-violet-50 text-violet-600",
    },
  ];

  const colCount = isAdmin ? 9 : 8;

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
              <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
            </svg>
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Tickets
            </h1>
            <p className="text-xs text-slate-500">
              Manage and track all support tickets in one place.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-brand-700"
        >
          <span>+</span>
          <span>Create New Ticket</span>
        </button>
      </div>

      <Alert type="error">{errorMessage}</Alert>
      <Alert type="success">{successMessage}</Alert>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Tabs + Tickets Table */}
        <div className="space-y-3 xl:col-span-9">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => handleTabChange(tab)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "border-brand-600 bg-white text-slate-900 shadow-2xs"
                      : "border-slate-200 bg-white/70 text-slate-600 hover:bg-white"
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {counts[tab]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Table Card */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
              <div className="flex items-center gap-2">
                {isAdmin ? (
                  <select
                    aria-label="Bulk Actions"
                    value=""
                    disabled={selectedIds.length === 0}
                    onChange={(e) => handleBulkStatusChange(e.target.value)}
                    className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 focus:border-brand-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">
                      {selectedIds.length > 0
                        ? `Bulk Actions (${selectedIds.length})`
                        : "Bulk Actions"}
                    </option>
                    <option value="Open">Mark Open</option>
                    <option value="In Progress">Mark In Progress</option>
                    <option value="Resolved">Mark Resolved</option>
                    <option value="Closed">Mark Closed</option>
                  </select>
                ) : (
                  <span className="text-xs font-semibold text-slate-600">
                    My Tickets
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span>Sort by:</span>
                <select
                  aria-label="Sort tickets"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="cursor-pointer bg-transparent font-semibold text-slate-800 focus:outline-none"
                >
                  <option value="lastUpdated">Last Updated</option>
                  <option value="createdAt">Created At</option>
                  <option value="priority">Priority</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                    {isAdmin && (
                      <th className="w-10 px-4 py-3">
                        <input
                          type="checkbox"
                          checked={allOnPageSelected}
                          onChange={toggleSelectAll}
                          aria-label="Select all tickets on this page"
                          className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                        />
                      </th>
                    )}
                    <th className={`py-3 pr-3 ${isAdmin ? "" : "pl-4"}`}>ID</th>
                    <th className="py-3 pr-3">Subject</th>
                    <th className="py-3 pr-3">Priority</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3 pr-3">Assigned To</th>
                    <th className="py-3 pr-3">Created At</th>
                    <th className="py-3 pr-3">Last Updated</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading && (
                    <tr>
                      <td
                        colSpan={colCount}
                        className="py-12 text-center text-xs text-slate-500"
                      >
                        Loading tickets...
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    pageTickets.map((ticket) => {
                      const isSelected = selectedIds.includes(ticket.id);
                      const assignee = ticket.assigned_to || "Unassigned";
                      const initials = getInitials(assignee);
                      const avatarColor = getAvatarColor(assignee);
                      const created = formatDateParts(ticket.created_at);
                      const updated = formatDateParts(ticket.updated_at);

                      return (
                        <tr
                          key={ticket.id}
                          className={`transition-colors hover:bg-slate-50/70 ${
                            isSelected ? "bg-brand-50/30" : ""
                          }`}
                        >
                          {isAdmin && (
                            <td className="px-4 py-3">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleRow(ticket.id)}
                                aria-label={`Select ${formatTicketCode(ticket.id)}`}
                                className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                              />
                            </td>
                          )}
                          <td
                            className={`py-3 pr-3 font-medium whitespace-nowrap text-slate-600 ${
                              isAdmin ? "" : "pl-4"
                            }`}
                          >
                            {formatTicketCode(ticket.id)}
                          </td>
                          <td className="max-w-[240px] py-3 pr-3">
                            <button
                              type="button"
                              onClick={() => openEditModal(ticket)}
                              className="cursor-pointer truncate text-left font-semibold text-slate-900 hover:text-brand-600"
                            >
                              {ticket.subject}
                            </button>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                {ticket.category || "General"}
                              </span>
                              {ticket.attachment_name &&
                                ticket.attachment_data && (
                                  <span className="inline-flex items-center gap-1.5 truncate text-[10px] font-medium">
                                    <a
                                      href={ticket.attachment_data}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="truncate text-brand-600 hover:underline"
                                    >
                                      {ticket.attachment_name}
                                    </a>
                                    <a
                                      href={ticket.attachment_data}
                                      download={ticket.attachment_name}
                                      className="text-slate-400 hover:text-slate-600"
                                      title={`Download ${ticket.attachment_name}`}
                                    >
                                      &darr;
                                    </a>
                                  </span>
                                )}
                            </div>
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${PRIORITY_STYLES[ticket.priority]}`}
                            >
                              {ticket.priority}
                            </span>
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[ticket.status]}`}
                            >
                              {ticket.status}
                            </span>
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              {initials ? (
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${avatarColor}`}
                                >
                                  {initials}
                                </span>
                              ) : (
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500">
                                  <svg
                                    className="h-3.5 w-3.5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    aria-hidden="true"
                                  >
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M20 21a8 8 0 1 0-16 0" />
                                  </svg>
                                </span>
                              )}
                              <span
                                className={
                                  initials
                                    ? "font-medium text-slate-700"
                                    : "text-slate-400"
                                }
                              >
                                {assignee}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap text-slate-600">
                            <p>{created.date}</p>
                            <p className="text-[10px] text-slate-400">
                              {created.time}
                            </p>
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap text-slate-600">
                            <p>{updated.date}</p>
                            <p className="text-[10px] text-slate-400">
                              {updated.time}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(ticket)}
                                className="cursor-pointer rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(ticket)}
                                className="cursor-pointer rounded-md border border-rose-200 px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                  {!loading && pageTickets.length === 0 && (
                    <tr>
                      <td
                        colSpan={colCount}
                        className="py-12 text-center text-xs text-slate-500"
                      >
                        {tickets.length === 0
                          ? "No tickets yet. Click + Create New Ticket to add one."
                          : "No tickets match your current filters."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
              <span>
                Showing {filteredTickets.length === 0 ? 0 : startIndex + 1} -{" "}
                {Math.min(startIndex + PAGE_SIZE, filteredTickets.length)} of{" "}
                {filteredTickets.length} tickets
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

        {/* Right: Ticket Summary + Filter Tickets */}
        <aside className="space-y-5 xl:col-span-3">
          {/* Ticket Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">Ticket Summary</h2>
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

          {/* Filter Tickets */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Filter Tickets
              </h2>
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
                  Status
                </label>
                <select
                  value={draftFilters.status}
                  onChange={(e) =>
                    setDraftFilters((prev) => ({
                      ...prev,
                      status: e.target.value,
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-brand-600 focus:outline-none"
                >
                  <option>All Statuses</option>
                  <option>Open</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                  <option>Closed</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Priority
                </label>
                <select
                  value={draftFilters.priority}
                  onChange={(e) =>
                    setDraftFilters((prev) => ({
                      ...prev,
                      priority: e.target.value,
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-brand-600 focus:outline-none"
                >
                  <option>All Priorities</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Assignee
                </label>
                <select
                  value={draftFilters.assignee}
                  onChange={(e) =>
                    setDraftFilters((prev) => ({
                      ...prev,
                      assignee: e.target.value,
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-brand-600 focus:outline-none"
                >
                  {assignees.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Date Range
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

      {/* Create / Edit Ticket Modal */}
      {isModalVisible && (
        <TicketFormModal
          key={activeEditingTicket ? activeEditingTicket.id : "new"}
          ticket={activeEditingTicket}
          isAdmin={isAdmin}
          leaders={leaders}
          onClose={closeModal}
          onSaved={handleTicketSaved}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2
              id="delete-modal-title"
              className="text-base font-bold text-slate-900"
            >
              Delete {formatTicketCode(deleteTarget.id)}?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              This will permanently delete &ldquo;{deleteTarget.subject}
              &rdquo;. This action cannot be undone.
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
                {deleting ? "Deleting..." : "Delete Ticket"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
