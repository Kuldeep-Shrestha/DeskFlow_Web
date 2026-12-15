import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";

const INITIAL_TICKETS = [
  {
    id: "#TKT-001",
    subject: "Unable to access my account",
    excerpt: "I'm getting an error when trying...",
    priority: "High",
    status: "Open",
    assignedTo: "John Doe",
    createdDate: "Apr 28, 2025",
    createdTime: "10:24 AM",
    updatedDate: "Apr 28, 2025",
    updatedTime: "10:42 AM",
    sortKey: 24,
  },
  {
    id: "#TKT-002",
    subject: "Software installation request",
    excerpt: "Need help installing the latest...",
    priority: "Medium",
    status: "In Progress",
    assignedTo: "Sarah Khan",
    createdDate: "Apr 28, 2025",
    createdTime: "09:12 AM",
    updatedDate: "Apr 28, 2025",
    updatedTime: "11:03 AM",
    sortKey: 23,
  },
  {
    id: "#TKT-003",
    subject: "Forgot password",
    excerpt: "I can't reset my password. The...",
    priority: "High",
    status: "Open",
    assignedTo: "Unassigned",
    createdDate: "Apr 27, 2025",
    createdTime: "04:45 PM",
    updatedDate: "Apr 27, 2025",
    updatedTime: "04:45 PM",
    sortKey: 22,
  },
  {
    id: "#TKT-004",
    subject: "Feature request: dark mode",
    excerpt: "It would be great to have a dark...",
    priority: "Low",
    status: "Resolved",
    assignedTo: "Priya Sharma",
    createdDate: "Apr 27, 2025",
    createdTime: "02:17 PM",
    updatedDate: "Apr 28, 2025",
    updatedTime: "01:20 PM",
    sortKey: 21,
  },
  {
    id: "#TKT-005",
    subject: "Billing inquiry",
    excerpt: "I was charged twice for my...",
    priority: "Medium",
    status: "In Progress",
    assignedTo: "David Wilson",
    createdDate: "Apr 26, 2025",
    createdTime: "11:03 AM",
    updatedDate: "Apr 27, 2025",
    updatedTime: "09:38 AM",
    sortKey: 20,
  },
  {
    id: "#TKT-006",
    subject: "Account suspension",
    excerpt: "My account was suspended...",
    priority: "High",
    status: "Open",
    assignedTo: "Unassigned",
    createdDate: "Apr 26, 2025",
    createdTime: "10:20 AM",
    updatedDate: "Apr 26, 2025",
    updatedTime: "10:20 AM",
    sortKey: 19,
  },
  {
    id: "#TKT-007",
    subject: "Login issue",
    excerpt: "Keep getting invalid credentials...",
    priority: "Medium",
    status: "In Progress",
    assignedTo: "Amit Lama",
    createdDate: "Apr 25, 2025",
    createdTime: "03:15 PM",
    updatedDate: "Apr 26, 2025",
    updatedTime: "08:12 AM",
    sortKey: 18,
  },
  {
    id: "#TKT-008",
    subject: "Request for account deletion",
    excerpt: "I want to permanently delete...",
    priority: "Low",
    status: "Resolved",
    assignedTo: "Sarah Khan",
    createdDate: "Apr 25, 2025",
    createdTime: "01:02 PM",
    updatedDate: "Apr 25, 2025",
    updatedTime: "04:27 PM",
    sortKey: 17,
  },
  {
    id: "#TKT-009",
    subject: "Dashboard not loading",
    excerpt: "The dashboard takes too long...",
    priority: "Medium",
    status: "Open",
    assignedTo: "John Doe",
    createdDate: "Apr 24, 2025",
    createdTime: "05:48 PM",
    updatedDate: "Apr 25, 2025",
    updatedTime: "09:14 AM",
    sortKey: 16,
  },
  {
    id: "#TKT-010",
    subject: "Error 500 on login",
    excerpt: "Getting a 500 internal server error...",
    priority: "High",
    status: "In Progress",
    assignedTo: "Priya Sharma",
    createdDate: "Apr 24, 2025",
    createdTime: "02:21 PM",
    updatedDate: "Apr 24, 2025",
    updatedTime: "06:33 PM",
    sortKey: 15,
  },
  {
    id: "#TKT-011",
    subject: "Workspace invite link expired",
    excerpt: "New agent invite link returned...",
    priority: "Medium",
    status: "Open",
    assignedTo: "David Wilson",
    createdDate: "Apr 24, 2025",
    createdTime: "11:15 AM",
    updatedDate: "Apr 24, 2025",
    updatedTime: "01:10 PM",
    sortKey: 14,
  },
  {
    id: "#TKT-012",
    subject: "Two-factor code not arriving",
    excerpt: "SMS verification delayed by...",
    priority: "High",
    status: "Open",
    assignedTo: "Amit Lama",
    createdDate: "Apr 23, 2025",
    createdTime: "04:02 PM",
    updatedDate: "Apr 23, 2025",
    updatedTime: "05:18 PM",
    sortKey: 13,
  },
  {
    id: "#TKT-013",
    subject: "Export tickets to CSV",
    excerpt: "Need monthly report export for...",
    priority: "Low",
    status: "Resolved",
    assignedTo: "Sarah Khan",
    createdDate: "Apr 23, 2025",
    createdTime: "01:40 PM",
    updatedDate: "Apr 23, 2025",
    updatedTime: "04:00 PM",
    sortKey: 12,
  },
  {
    id: "#TKT-014",
    subject: "Update team notification rules",
    excerpt: "Alerts should notify the on-call...",
    priority: "Medium",
    status: "In Progress",
    assignedTo: "John Doe",
    createdDate: "Apr 22, 2025",
    createdTime: "03:20 PM",
    updatedDate: "Apr 23, 2025",
    updatedTime: "10:15 AM",
    sortKey: 11,
  },
  {
    id: "#TKT-015",
    subject: "Cannot upload PDF attachment",
    excerpt: "Attachment upload stalls at 80%...",
    priority: "High",
    status: "Open",
    assignedTo: "Priya Sharma",
    createdDate: "Apr 22, 2025",
    createdTime: "10:05 AM",
    updatedDate: "Apr 22, 2025",
    updatedTime: "12:30 PM",
    sortKey: 10,
  },
  {
    id: "#TKT-016",
    subject: "Role permissions clarification",
    excerpt: "Can agents edit closed ticket...",
    priority: "Low",
    status: "Closed",
    assignedTo: "David Wilson",
    createdDate: "Apr 21, 2025",
    createdTime: "04:12 PM",
    updatedDate: "Apr 22, 2025",
    updatedTime: "09:00 AM",
    sortKey: 9,
  },
  {
    id: "#TKT-017",
    subject: "Email signature formatting",
    excerpt: "Line breaks missing in reply...",
    priority: "Low",
    status: "Resolved",
    assignedTo: "Amit Lama",
    createdDate: "Apr 21, 2025",
    createdTime: "11:45 AM",
    updatedDate: "Apr 21, 2025",
    updatedTime: "03:10 PM",
    sortKey: 8,
  },
  {
    id: "#TKT-018",
    subject: "API key rotation request",
    excerpt: "Need to rotate integration key...",
    priority: "Medium",
    status: "Resolved",
    assignedTo: "John Doe",
    createdDate: "Apr 20, 2025",
    createdTime: "02:55 PM",
    updatedDate: "Apr 21, 2025",
    updatedTime: "09:40 AM",
    sortKey: 7,
  },
  {
    id: "#TKT-019",
    subject: "Keyboard shortcuts guide",
    excerpt: "Where can I view shortcut keys...",
    priority: "Low",
    status: "Closed",
    assignedTo: "Sarah Khan",
    createdDate: "Apr 20, 2025",
    createdTime: "09:30 AM",
    updatedDate: "Apr 20, 2025",
    updatedTime: "11:05 AM",
    sortKey: 6,
  },
  {
    id: "#TKT-020",
    subject: "Custom domain SSL renewal",
    excerpt: "Verify DNS CNAME record for...",
    priority: "High",
    status: "In Progress",
    assignedTo: "Priya Sharma",
    createdDate: "Apr 19, 2025",
    createdTime: "05:10 PM",
    updatedDate: "Apr 20, 2025",
    updatedTime: "08:50 AM",
    sortKey: 5,
  },
  {
    id: "#TKT-021",
    subject: "Duplicate notification emails",
    excerpt: "Receiving two alerts per reply...",
    priority: "Medium",
    status: "Open",
    assignedTo: "Unassigned",
    createdDate: "Apr 19, 2025",
    createdTime: "01:22 PM",
    updatedDate: "Apr 19, 2025",
    updatedTime: "02:45 PM",
    sortKey: 4,
  },
  {
    id: "#TKT-022",
    subject: "Archive old announcements",
    excerpt: "Clean up Q1 workspace notices...",
    priority: "Low",
    status: "Resolved",
    assignedTo: "David Wilson",
    createdDate: "Apr 18, 2025",
    createdTime: "03:05 PM",
    updatedDate: "Apr 19, 2025",
    updatedTime: "10:00 AM",
    sortKey: 3,
  },
  {
    id: "#TKT-023",
    subject: "Timezone display mismatch",
    excerpt: "Timestamps show UTC instead...",
    priority: "Medium",
    status: "Resolved",
    assignedTo: "Amit Lama",
    createdDate: "Apr 18, 2025",
    createdTime: "10:40 AM",
    updatedDate: "Apr 18, 2025",
    updatedTime: "04:15 PM",
    sortKey: 2,
  },
  {
    id: "#TKT-024",
    subject: "Onboarding training session",
    excerpt: "Schedule walkthrough for new...",
    priority: "Low",
    status: "Closed",
    assignedTo: "John Doe",
    createdDate: "Apr 17, 2025",
    createdTime: "02:00 PM",
    updatedDate: "Apr 18, 2025",
    updatedTime: "09:30 AM",
    sortKey: 1,
  },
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

const AVATAR_COLORS = {
  "John Doe": "bg-brand-600",
  "Sarah Khan": "bg-sky-600",
  "Priya Sharma": "bg-brand-700",
  "David Wilson": "bg-blue-600",
  "Amit Lama": "bg-indigo-600",
};

const PRIORITY_WEIGHT = { High: 3, Medium: 2, Low: 1 };
const PAGE_SIZE = 10;

function getInitials(name) {
  if (!name || name === "Unassigned") return "";
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function Tickets() {
  const { search = "" } = useOutletContext() ?? {};
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [activeTab, setActiveTab] = useState("All");
  const [sortBy, setSortBy] = useState("lastUpdated");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);

  // Sidebar filter form state & applied filters
  const [draftFilters, setDraftFilters] = useState({
    status: "All Statuses",
    priority: "All Priorities",
    assignee: "All Assignees",
    dateRange: "Last 7 days",
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);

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
    const names = Array.from(new Set(tickets.map((t) => t.assignedTo)));
    return ["All Assignees", ...names];
  }, [tickets]);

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
        ticket.assignedTo !== appliedFilters.assignee
      ) {
        return false;
      }
      if (q) {
        const matches =
          ticket.id.toLowerCase().includes(q) ||
          ticket.subject.toLowerCase().includes(q) ||
          ticket.assignedTo.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "priority") {
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }
      if (sortBy === "createdAt") {
        return a.sortKey - b.sortKey;
      }
      return b.sortKey - a.sortKey;
    });
  }, [tickets, activeTab, appliedFilters, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageTickets = filteredTickets.slice(startIndex, startIndex + PAGE_SIZE);

  const allOnPageSelected =
    pageTickets.length > 0 &&
    pageTickets.every((ticket) => selectedIds.includes(ticket.id));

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

  function handleBulkStatusChange(nextStatus) {
    if (!nextStatus || selectedIds.length === 0) return;
    setTickets((prev) =>
      prev.map((ticket) =>
        selectedIds.includes(ticket.id)
          ? { ...ticket, status: nextStatus }
          : ticket
      )
    );
    setSelectedIds([]);
  }

  function handleApplyFilters(e) {
    e.preventDefault();
    setAppliedFilters(draftFilters);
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
      delta: "↑ 20%",
      badgeClass: "bg-brand-50 text-brand-600",
    },
    {
      label: "Open Tickets",
      value: counts.Open,
      delta: "↑ 14%",
      badgeClass: "bg-blue-50 text-brand-600",
    },
    {
      label: "Resolved Tickets",
      value: 14,
      delta: "↑ 27%",
      badgeClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Avg. Response Time",
      value: "2h 36m",
      delta: "↓ 32%",
      badgeClass: "bg-violet-50 text-violet-600",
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
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-brand-700"
        >
          <span>+</span>
          <span>Create New Ticket</span>
        </button>
      </div>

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
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={allOnPageSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all tickets on this page"
                        className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      />
                    </th>
                    <th className="py-3 pr-3">ID</th>
                    <th className="py-3 pr-3">Subject</th>
                    <th className="py-3 pr-3">Priority</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3 pr-3">Assigned To</th>
                    <th className="py-3 pr-3">Created At</th>
                    <th className="py-3 pr-3">Last Updated</th>
                    <th className="w-10 px-3 py-3 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pageTickets.map((ticket) => {
                    const isSelected = selectedIds.includes(ticket.id);
                    const initials = getInitials(ticket.assignedTo);
                    const avatarColor =
                      AVATAR_COLORS[ticket.assignedTo] || "bg-slate-200";

                    return (
                      <tr
                        key={ticket.id}
                        className={`transition-colors hover:bg-slate-50/70 ${
                          isSelected ? "bg-brand-50/30" : ""
                        }`}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleRow(ticket.id)}
                            aria-label={`Select ${ticket.id}`}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                          />
                        </td>
                        <td className="py-3 pr-3 font-medium whitespace-nowrap text-slate-600">
                          {ticket.id}
                        </td>
                        <td className="max-w-[220px] py-3 pr-3">
                          <p className="truncate font-semibold text-slate-900">
                            {ticket.subject}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-slate-400">
                            {ticket.excerpt}
                          </p>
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
                              {ticket.assignedTo}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap text-slate-600">
                          <p>{ticket.createdDate}</p>
                          <p className="text-[10px] text-slate-400">
                            {ticket.createdTime}
                          </p>
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap text-slate-600">
                          <p>{ticket.updatedDate}</p>
                          <p className="text-[10px] text-slate-400">
                            {ticket.updatedTime}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            aria-label={`Actions for ${ticket.id}`}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            &bull;&bull;&bull;
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {pageTickets.length === 0 && (
                    <tr>
                      <td
                        colSpan={9}
                        className="py-10 text-center text-xs text-slate-500"
                      >
                        No tickets match your current filters.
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
                  <div className="text-right">
                    <span className="inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      {item.delta}
                    </span>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      vs. last 7 days
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Filter Tickets */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">Filter Tickets</h2>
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
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>All time</option>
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
    </div>
  );
}
