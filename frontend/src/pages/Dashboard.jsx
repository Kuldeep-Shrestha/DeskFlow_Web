import { Link, useOutletContext } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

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
  { label: "Create New Ticket", to: "/tickets?new=1" },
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
  const { user } = useAuth();
  const { search = "" } = useOutletContext() ?? {};

  const displayName = user?.name || "User";
  const firstName = displayName.split(" ")[0];
  const displayRole = formatRole(user?.role);
  const createdDisplay = formatCreatedAt(user?.created_at);

  const filteredTickets = recentTickets.filter((ticket) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      ticket.id.toLowerCase().includes(q) ||
      ticket.subject.toLowerCase().includes(q) ||
      ticket.assignedTo.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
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
          <h2 className="text-sm font-bold text-slate-900">Quick Actions</h2>
          <div className="mt-4 space-y-2.5">
            {quickActions.map((action) =>
              action.to ? (
                <Link
                  key={action.label}
                  to={action.to}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition-colors hover:border-brand-200 hover:bg-brand-50/50"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-white">
                      +
                    </span>
                    <span>{action.label}</span>
                  </span>
                  <span className="text-slate-400">&rsaquo;</span>
                </Link>
              ) : (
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
              )
            )}
          </div>
        </section>
      </div>

      {/* Bottom Row: Recent Tickets + Recent Activity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Recent Tickets</h2>
            <Link
              to="/tickets"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View All
            </Link>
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
                    <td className="py-3 text-slate-700">{ticket.assignedTo}</td>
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
          <h2 className="text-sm font-bold text-slate-900">Recent Activity</h2>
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
    </div>
  );
}
