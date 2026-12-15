import { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { fetchTickets } from "../api/tickets";

const PRIORITY_STYLES = {
  High: "bg-rose-50 text-rose-700",
  Medium: "bg-amber-50 text-amber-700",
  Low: "bg-blue-50 text-brand-700",
};

const STATUS_STYLES = {
  Open: "bg-brand-50 text-brand-700",
  "In Progress": "bg-blue-50 text-brand-700",
  Resolved: "bg-emerald-50 text-emerald-700",
  Closed: "bg-slate-100 text-slate-600",
};

const quickActions = [
  { label: "Create New Ticket", to: "/tickets?new=1" },
  { label: "Manage Users", to: "/users", roles: ["admin"] },
  { label: "View Announcements" },
  { label: "Settings" },
];

const OVERVIEW_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const OVERVIEW_X_POSITIONS = [16, 60, 104, 148, 192, 236, 280];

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

function formatTicketCode(id) {
  return `#TKT-${String(id).padStart(3, "0")}`;
}

function TicketsOverviewChart({ tickets }) {
  const countsByDay = useMemo(() => {
    const map = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
    tickets.forEach((ticket) => {
      const date = new Date(ticket.created_at);
      if (Number.isNaN(date.getTime())) return;
      const label = date.toLocaleDateString("en-US", { weekday: "short" });
      if (map[label] !== undefined) map[label] += 1;
    });
    return OVERVIEW_DAYS.map((d) => map[d]);
  }, [tickets]);

  const maxVal = Math.max(1, ...countsByDay);
  const hasTickets = tickets.length > 0;
  const coords = countsByDay.map((val, i) => [
    OVERVIEW_X_POSITIONS[i],
    hasTickets ? Math.round(98 - (val / maxVal) * 68) : 98,
  ]);
  const polyline = coords.map(([x, y]) => `${x},${y}`).join(" ");

  return (
    <div className="mt-4">
      <svg
        viewBox="0 0 300 120"
        className="h-44 w-full"
        role="img"
        aria-label="Weekly tickets overview chart"
      >
        {[25, 50, 75, 98].map((y) => (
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
        <polyline
          points={polyline}
          fill="none"
          stroke={hasTickets ? "#155dfc" : "#cbd5e1"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {!hasTickets && (
          <text
            x="150"
            y="58"
            textAnchor="middle"
            className="fill-slate-400 text-[10px]"
          >
            No ticket activity yet
          </text>
        )}
        {coords.map(([x, y], index) => (
          <g key={OVERVIEW_DAYS[index]}>
            <circle
              cx={x}
              cy={y}
              r="2.8"
              fill={hasTickets ? "#155dfc" : "#94a3b8"}
            />
            <text
              x={x}
              y="115"
              textAnchor="middle"
              className="fill-slate-400 text-[9px]"
            >
              {OVERVIEW_DAYS[index]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function PriorityDonutChart({ total, high, medium, low }) {
  const circumference = 2 * Math.PI * 38;
  const segments =
    total > 0
      ? [
          { color: "#f43f5e", fraction: high / total, offset: 0 },
          { color: "#fbbf24", fraction: medium / total, offset: high / total },
          {
            color: "#155dfc",
            fraction: low / total,
            offset: (high + medium) / total,
          },
        ]
      : [];

  return (
    <svg
      viewBox="0 0 110 110"
      className="h-32 w-32 shrink-0"
      role="img"
      aria-label="Tickets by priority breakdown"
    >
      <circle
        cx="55"
        cy="55"
        r="38"
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="16"
      />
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
        {total}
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
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const data = await fetchTickets();
        if (!ignore) {
          setTickets(data.tickets ?? []);
        }
      } catch {
        if (!ignore) {
          setTickets([]);
        }
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const displayName = user?.name || "User";
  const firstName = displayName.split(" ")[0];
  const displayRole = formatRole(user?.role);
  const createdDisplay = formatCreatedAt(user?.created_at);

  const stats = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter((t) => t.status === "Open").length;
    const resolved = tickets.filter((t) => t.status === "Resolved").length;
    const closed = tickets.filter((t) => t.status === "Closed").length;
    const high = tickets.filter((t) => t.priority === "High").length;
    const medium = tickets.filter((t) => t.priority === "Medium").length;
    const low = tickets.filter((t) => t.priority === "Low").length;
    const pct = (n) => (total > 0 ? `${Math.round((n / total) * 100)}%` : "0%");
    return { total, open, resolved, closed, high, medium, low, pct };
  }, [tickets]);

  const kpiCards = [
    {
      label: "Total Tickets",
      value: stats.total,
      badgeClass: "bg-brand-50 text-brand-600",
    },
    {
      label: "Open Tickets",
      value: stats.open,
      badgeClass: "bg-blue-50 text-brand-600",
    },
    {
      label: "Resolved Tickets",
      value: stats.resolved,
      badgeClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Closed Tickets",
      value: stats.closed,
      badgeClass: "bg-violet-50 text-violet-600",
    },
  ];

  const priorityBreakdown = [
    {
      label: "High",
      count: stats.high,
      percent: stats.pct(stats.high),
      dotClass: "bg-rose-500",
    },
    {
      label: "Medium",
      count: stats.medium,
      percent: stats.pct(stats.medium),
      dotClass: "bg-amber-400",
    },
    {
      label: "Low",
      count: stats.low,
      percent: stats.pct(stats.low),
      dotClass: "bg-brand-600",
    },
  ];

  const filteredTickets = tickets
    .filter((ticket) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        formatTicketCode(ticket.id).toLowerCase().includes(q) ||
        ticket.subject.toLowerCase().includes(q) ||
        (ticket.assigned_to || "").toLowerCase().includes(q)
      );
    })
    .slice(0, 5);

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
          <TicketsOverviewChart tickets={tickets} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-4">
          <h2 className="text-sm font-bold text-slate-900">
            Tickets by Priority
          </h2>
          <div className="mt-6 flex items-center justify-around gap-4">
            <PriorityDonutChart
              total={stats.total}
              high={stats.high}
              medium={stats.medium}
              low={stats.low}
            />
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
            {quickActions
              .filter((action) => !action.roles || action.roles.includes(user?.role))
              .map((action) =>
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
                      {formatTicketCode(ticket.id)}
                    </td>
                    <td className="py-3 pr-3 font-medium text-slate-900">
                      {ticket.subject}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${PRIORITY_STYLES[ticket.priority]}`}
                      >
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[ticket.status]}`}
                      >
                        {ticket.status}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-slate-500">
                      {formatCreatedAt(ticket.created_at)}
                    </td>
                    <td className="py-3 text-slate-700">
                      {ticket.assigned_to || "Unassigned"}
                    </td>
                  </tr>
                ))}
                {filteredTickets.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 text-center text-xs text-slate-500"
                    >
                      {tickets.length === 0
                        ? "No tickets yet."
                        : `No tickets match "${search}".`}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-4">
          <h2 className="text-sm font-bold text-slate-900">Recent Activity</h2>
          {filteredTickets.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-500">
              No recent activity yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {filteredTickets.map((ticket) => (
                <li key={ticket.id} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                    &bull;
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {formatTicketCode(ticket.id)} &middot; {ticket.status}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {ticket.subject}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
