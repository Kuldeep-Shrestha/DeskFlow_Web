import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DeskFlowLogo } from "../components/ui/Icons";
import { useAuth } from "../hooks/useAuth";

const sidebarItems = [
  { id: "dashboard", label: "Dashboard" },
  { id: "tickets", label: "Tickets" },
  { id: "new-ticket", label: "New Ticket" },
  { id: "announcements", label: "Announcements" },
  { id: "users", label: "Users" },
  { id: "settings", label: "Settings" },
];

const kpiCards = [
  {
    label: "Total Tickets",
    value: "24",
    change: "20%",
    trend: "up",
    badgeClass: "bg-brand-50 text-brand-600",
    pillClass: "bg-emerald-50 text-emerald-700",
  },
  {
    label: "Open Tickets",
    value: "8",
    change: "14%",
    trend: "up",
    badgeClass: "bg-blue-50 text-brand-600",
    pillClass: "bg-emerald-50 text-emerald-700",
  },
  {
    label: "Resolved Tickets",
    value: "14",
    change: "27%",
    trend: "up",
    badgeClass: "bg-emerald-50 text-emerald-600",
    pillClass: "bg-emerald-50 text-emerald-700",
  },
  {
    label: "Average Response Time",
    value: "2h 36m",
    change: "32%",
    trend: "down",
    badgeClass: "bg-violet-50 text-violet-600",
    pillClass: "bg-emerald-50 text-emerald-700",
  },
];

const priorityBreakdown = [
  { label: "High", count: 5, percent: "21%", dotClass: "bg-rose-500" },
  { label: "Medium", count: 11, percent: "46%", dotClass: "bg-amber-400" },
  { label: "Low", count: 8, percent: "33%", dotClass: "bg-brand-600" },
];

const quickActions = [
  { label: "Create New Ticket" },
  { label: "Manage Users" },
  { label: "View Announcements" },
  { label: "Settings" },
];

const recentTickets = [
  {
    id: "#TKT-001",
    subject: "Unable to access my account",
    priority: "High",
    priorityClass: "bg-rose-50 text-rose-700",
    status: "Open",
    statusClass: "bg-brand-50 text-brand-700",
    createdAt: "Apr 28, 2025 10:24 AM",
    assignedTo: "Unassigned",
  },
  {
    id: "#TKT-002",
    subject: "Software installation request",
    priority: "Medium",
    priorityClass: "bg-amber-50 text-amber-700",
    status: "In Progress",
    statusClass: "bg-blue-50 text-brand-700",
    createdAt: "Apr 28, 2025 09:12 AM",
    assignedTo: "Sarah Khan",
  },
  {
    id: "#TKT-003",
    subject: "Forgot password",
    priority: "High",
    priorityClass: "bg-rose-50 text-rose-700",
    status: "Open",
    statusClass: "bg-brand-50 text-brand-700",
    createdAt: "Apr 27, 2025 04:45 PM",
    assignedTo: "Mike Chen",
  },
  {
    id: "#TKT-004",
    subject: "Feature request: dark mode",
    priority: "Low",
    priorityClass: "bg-blue-50 text-brand-700",
    status: "Resolved",
    statusClass: "bg-emerald-50 text-emerald-700",
    createdAt: "Apr 27, 2025 02:17 PM",
    assignedTo: "Priya Sharma",
  },
  {
    id: "#TKT-005",
    subject: "Billing inquiry",
    priority: "Medium",
    priorityClass: "bg-amber-50 text-amber-700",
    status: "In Progress",
    statusClass: "bg-blue-50 text-brand-700",
    createdAt: "Apr 26, 2025 11:03 AM",
    assignedTo: "David Wilson",
  },
];

const recentActivity = [
  {
    title: "Ticket #TKT-004 was resolved",
    detail: "Feature request: dark mode",
    time: "2h ago",
    badgeClass: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "New user registered",
    detail: "john.doe@example.com",
    time: "4h ago",
    badgeClass: "bg-brand-100 text-brand-700",
  },
  {
    title: "Ticket #TKT-002 updated",
    detail: "Status changed to In Progress",
    time: "5h ago",
    badgeClass: "bg-blue-100 text-brand-700",
  },
  {
    title: "User assigned",
    detail: "Ticket #TKT-003 assigned to Mike Chen",
    time: "6h ago",
    badgeClass: "bg-violet-100 text-violet-700",
  },
  {
    title: "Ticket #TKT-001 created",
    detail: "Unable to access my account",
    time: "8h ago",
    badgeClass: "bg-brand-100 text-brand-700",
  },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatRole(role) {
  if (!role) return "Member";
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function formatCreatedAt(value) {
  if (!value) return "Unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
}

function SidebarIcon({ id }) {
  const props = {
    className: "h-4 w-4 shrink-0",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (id === "dashboard") {
    return (
      <svg {...props}>
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    );
  }
  if (id === "tickets") {
    return (
      <svg {...props}>
        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      </svg>
    );
  }
  if (id === "new-ticket") {
    return (
      <svg {...props}>
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="M8 12h8" />
        <path d="M12 8v8" />
      </svg>
    );
  }
  if (id === "announcements") {
    return (
      <svg {...props}>
        <path d="m3 11 18-5v12L3 14v-3z" />
        <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
      </svg>
    );
  }
  if (id === "users") {
    return (
      <svg {...props}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function TicketsOverviewChart() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const points = [
    [16, 76],
    [60, 56],
    [104, 76],
    [148, 56],
    [192, 48],
    [236, 62],
    [280, 38],
  ];

  return (
    <div className="mt-4">
      <svg
        viewBox="0 0 300 120"
        className="h-44 w-full"
        role="img"
        aria-label="Weekly tickets overview chart"
      >
        <defs>
          <linearGradient id="overviewArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#155dfc" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#155dfc" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[25, 50, 75, 100].map((y) => (
          <line
            key={y}
            x1="12"
            y1={y}
            x2="288"
            y2={y}
            stroke="#f1f5f9"
            strokeWidth="1"
          />
        ))}
        <path
          d="M16 76 C38 66, 38 56, 60 56 C82 56, 82 76, 104 76 C126 76, 126 56, 148 56 C170 56, 170 48, 192 48 C214 48, 214 62, 236 62 C258 62, 258 46, 280 38 L280 102 L16 102 Z"
          fill="url(#overviewArea)"
        />
        <path
          d="M16 76 C38 66, 38 56, 60 56 C82 56, 82 76, 104 76 C126 76, 126 56, 148 56 C170 56, 170 48, 192 48 C214 48, 214 62, 236 62 C258 62, 258 46, 280 38"
          fill="none"
          stroke="#155dfc"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {points.map(([x, y], index) => (
          <g key={days[index]}>
            <circle cx={x} cy={y} r="3" fill="#155dfc" />
            <text
              x={x}
              y="115"
              textAnchor="middle"
              className="fill-slate-400 text-[9px]"
            >
              {days[index]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function PriorityDonutChart() {
  const circumference = 2 * Math.PI * 38;
  const segments = [
    { color: "#f43f5e", fraction: 0.21, offset: 0 },
    { color: "#fbbf24", fraction: 0.46, offset: 0.21 },
    { color: "#155dfc", fraction: 0.33, offset: 0.67 },
  ];

  return (
    <svg
      viewBox="0 0 110 110"
      className="h-32 w-32 shrink-0"
      role="img"
      aria-label="Tickets by priority breakdown"
    >
      <g transform="rotate(-90 55 55)">
        {segments.map((seg) => (
          <circle
            key={seg.color}
            cx="55"
            cy="55"
            r="38"
            fill="none"
            stroke={seg.color}
            strokeWidth="16"
            strokeDasharray={`${seg.fraction * circumference} ${circumference}`}
            strokeDashoffset={-seg.offset * circumference}
          />
        ))}
      </g>
      <text
        x="55"
        y="53"
        textAnchor="middle"
        className="fill-slate-900 text-base font-bold"
      >
        24
      </text>
      <text
        x="55"
        y="66"
        textAnchor="middle"
        className="fill-slate-500 text-[9px]"
      >
        Total
      </text>
    </svg>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const displayName = user?.name || "User";
  const firstName = displayName.split(" ")[0];
  const displayRole = formatRole(user?.role);
  const createdDisplay = formatCreatedAt(user?.created_at);
  const avatarInitial = displayName.charAt(0).toUpperCase();

  const filteredTickets = recentTickets.filter((ticket) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      ticket.id.toLowerCase().includes(q) ||
      ticket.subject.toLowerCase().includes(q) ||
      ticket.assignedTo.toLowerCase().includes(q)
    );
  });

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col justify-between bg-brand-700 px-4 py-6 text-white lg:flex">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 px-2 text-lg font-bold tracking-tight text-white"
          >
            <DeskFlowLogo className="h-6 w-6 text-white" />
            <span>DeskFlow</span>
          </Link>

          <nav className="mt-8 space-y-1">
            {sidebarItems.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "bg-white/15 font-semibold text-white"
                      : "text-blue-100 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <SidebarIcon id={item.id} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-blue-100 transition-colors hover:bg-white/10 hover:text-white"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" x2="9" y1="12" y2="12" />
          </svg>
          <span>Sign out</span>
        </button>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col justify-between bg-brand-700 px-4 py-6 text-white">
            <div>
              <div className="flex items-center justify-between px-2">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2.5 text-lg font-bold text-white"
                >
                  <DeskFlowLogo className="h-6 w-6 text-white" />
                  <span>DeskFlow</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-2 py-1 text-xs text-blue-100 hover:bg-white/10"
                >
                  Close
                </button>
              </div>
              <nav className="mt-8 space-y-1">
                {sidebarItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                      activeNav === item.id
                        ? "bg-white/15 font-semibold text-white"
                        : "text-blue-100 hover:bg-white/10"
                    }`}
                  >
                    <SidebarIcon id={item.id} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-blue-100 hover:bg-white/10"
            >
              <span>Sign out</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              Menu
            </button>

            <div className="relative w-full max-w-sm">
              <svg
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tickets, users, or keywords..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
            </button>

            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                {avatarInitial}
              </span>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold text-slate-900">
                  {displayName}
                </p>
                <p className="text-[11px] text-slate-500">{displayRole}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="flex-1 space-y-6 p-4 sm:p-6">
          {/* Greeting + Required User Account Details */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {getGreeting()}, {firstName}!
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Here&apos;s what&apos;s happening with your helpdesk today.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-2xs sm:grid-cols-3 sm:gap-6">
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                  User Name
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {displayName}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                  Role
                </p>
                <span className="mt-0.5 inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                  {displayRole}
                </span>
              </div>
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                  Account Created
                </p>
                <p className="mt-0.5 text-sm font-medium text-slate-700">
                  {createdDisplay}
                </p>
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpiCards.map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {card.label}
                    </p>
                    <p className="mt-1.5 text-2xl font-bold text-slate-900">
                      {card.value}
                    </p>
                  </div>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.badgeClass}`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full bg-current" />
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-semibold ${card.pillClass}`}
                  >
                    {card.trend === "up" ? "↑" : "↓"} {card.change}
                  </span>
                  <span className="text-slate-400">vs. last 7 days</span>
                </div>
              </div>
            ))}
          </div>

          {/* Middle Row: Overview + Priority + Quick Actions */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  Tickets Overview
                </h2>
                <span className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600">
                  Last 7 days
                </span>
              </div>
              <TicketsOverviewChart />
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-4">
              <h2 className="text-sm font-bold text-slate-900">
                Tickets by Priority
              </h2>
              <div className="mt-6 flex items-center justify-around gap-4">
                <PriorityDonutChart />
                <ul className="space-y-3 text-xs">
                  {priorityBreakdown.map((item) => (
                    <li
                      key={item.label}
                      className="flex items-center justify-between gap-4"
                    >
                      <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${item.dotClass}`}
                        />
                        <span>{item.label}</span>
                      </span>
                      <span className="font-semibold text-slate-900">
                        {item.count}{" "}
                        <span className="font-normal text-slate-400">
                          ({item.percent})
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-3">
              <h2 className="text-sm font-bold text-slate-900">
                Quick Actions
              </h2>
              <div className="mt-4 space-y-2.5">
                {quickActions.map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition-colors hover:border-brand-200 hover:bg-brand-50/50"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-white">
                        +
                      </span>
                      <span>{action.label}</span>
                    </span>
                    <span className="text-slate-400">&rsaquo;</span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* Bottom Row: Recent Tickets + Recent Activity */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-8">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  Recent Tickets
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveNav("tickets")}
                  className="cursor-pointer text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  View All
                </button>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-400 uppercase">
                      <th className="py-2.5 pr-3">ID</th>
                      <th className="py-2.5 pr-3">Subject</th>
                      <th className="py-2.5 pr-3">Priority</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 pr-3">Created At</th>
                      <th className="py-2.5">Assigned To</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTickets.map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-3 font-semibold text-slate-600">
                          {ticket.id}
                        </td>
                        <td className="py-3 pr-3 font-medium text-slate-900">
                          {ticket.subject}
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${ticket.priorityClass}`}
                          >
                            {ticket.priority}
                          </span>
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${ticket.statusClass}`}
                          >
                            {ticket.status}
                          </span>
                        </td>
                        <td className="py-3 pr-3 text-slate-500">
                          {ticket.createdAt}
                        </td>
                        <td className="py-3 text-slate-700">
                          {ticket.assignedTo}
                        </td>
                      </tr>
                    ))}
                    {filteredTickets.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-6 text-center text-xs text-slate-500"
                        >
                          No tickets match &ldquo;{search}&rdquo;.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-4">
              <h2 className="text-sm font-bold text-slate-900">
                Recent Activity
              </h2>
              <ul className="mt-4 space-y-4">
                {recentActivity.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${item.badgeClass}`}
                    >
                      &bull;
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {item.title}
                        </p>
                        <span className="shrink-0 text-[11px] text-slate-400">
                          {item.time}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
