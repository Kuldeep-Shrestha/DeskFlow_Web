import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { changePassword, updateProfile } from "../api/auth";

const ROLE_STYLES = {
  admin: "bg-violet-50 text-violet-700",
  leader: "bg-sky-50 text-sky-700",
  user: "bg-blue-50 text-brand-600",
};

const DEFAULT_PREFERENCES = {
  defaultTicketsTab: "All",
  ticketStatusAlerts: true,
  assignmentAlerts: true,
  announcementAlerts: true,
  compactTables: false,
};

function getPreferenceStorageKey(userId) {
  return `deskflow_preferences_${userId || "guest"}`;
}

function loadSavedPreferences(userId) {
  try {
    const raw = localStorage.getItem(getPreferenceStorageKey(userId));
    if (!raw) return DEFAULT_PREFERENCES;
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function formatRoleLabel(role) {
  if (!role) return "User";
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function formatAccountCode(id) {
  if (!id) return "—";
  return `#USR-${String(id).padStart(3, "0")}`;
}

function formatMemberSince(value) {
  if (!value) return "Unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function Settings() {
  const { user, logout, updateAuthUser } = useAuth();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState(() => ({
    name: user?.name || "",
    email: user?.email || "",
  }));
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [preferences, setPreferences] = useState(() =>
    loadSavedPreferences(user?.id)
  );
  const [prefSaved, setPrefSaved] = useState("");

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");

    if (profileForm.name.trim().length < 2) {
      setProfileError("Name must be at least 2 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email.trim())) {
      setProfileError("Please enter a valid email address.");
      return;
    }

    setProfileSaving(true);
    try {
      const data = await updateProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim().toLowerCase(),
      });
      if (data.user) {
        updateAuthUser(data.user);
        setProfileForm({ name: data.user.name, email: data.user.email });
      }
      setProfileSuccess("Profile updated successfully.");
    } catch (err) {
      setProfileError(err.message || "Could not update profile.");
    } finally {
      setProfileSaving(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!passwordForm.currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordSuccess("Password updated successfully.");
    } catch (err) {
      setPasswordError(err.message || "Could not update password.");
    } finally {
      setPasswordSaving(false);
    }
  }

  function handleSavePreferences(e) {
    e.preventDefault();
    setPrefSaved("");
    try {
      localStorage.setItem(
        getPreferenceStorageKey(user?.id),
        JSON.stringify(preferences)
      );
      setPrefSaved("Workspace preferences saved for this device.");
    } catch {
      setPrefSaved("Could not save preferences in browser storage.");
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  const displayName = user?.name || "User";
  const displayEmail = user?.email || "";
  const roleLabel = formatRoleLabel(user?.role);

  return (
    <div className="w-full space-y-5">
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
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Settings
            </h1>
            <p className="text-xs text-slate-500">
              Manage your account profile, password security, and workspace
              preferences.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid w-full grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Profile, Password, Preferences */}
        <div className="min-w-0 space-y-5 lg:col-span-8">
          {/* Profile Information */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900">
                Profile Information
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Update your display name and email address used across DeskFlow.
              </p>
            </div>

            <form onSubmit={handleProfileSubmit} className="mt-4 space-y-4">
              <Alert type="error">{profileError}</Alert>
              <Alert type="success">{profileSuccess}</Alert>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="settings-name"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Full Name
                  </label>
                  <input
                    id="settings-name"
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="settings-email"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Email Address
                  </label>
                  <input
                    id="settings-email"
                    type="email"
                    required
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <Button type="submit" disabled={profileSaving}>
                  {profileSaving ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </form>
          </section>

          {/* Change Password */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900">
                Password & Security
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Keep your account secure by using a strong password of at least
                8 characters.
              </p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-4">
              <Alert type="error">{passwordError}</Alert>
              <Alert type="success">{passwordSuccess}</Alert>

              <PasswordInput
                id="settings-current-password"
                label="Current Password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    currentPassword: e.target.value,
                  }))
                }
                placeholder="Enter your current password"
                autoComplete="current-password"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <PasswordInput
                  id="settings-new-password"
                  label="New Password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                    }))
                  }
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                />

                <PasswordInput
                  id="settings-confirm-password"
                  label="Confirm New Password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({
                      ...prev,
                      confirmPassword: e.target.value,
                    }))
                  }
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                />
              </div>

              <div className="flex justify-end pt-1">
                <Button type="submit" disabled={passwordSaving}>
                  {passwordSaving ? "Updating..." : "Update Password"}
                </Button>
              </div>
            </form>
          </section>

          {/* Workspace Preferences */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900">
                Workspace Preferences
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Customize notification and helpdesk display preferences for this
                browser.
              </p>
            </div>

            <form onSubmit={handleSavePreferences} className="mt-4 space-y-4">
              <Alert type="success">{prefSaved}</Alert>

              <div>
                <label
                  htmlFor="pref-default-tab"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Default Tickets View
                </label>
                <select
                  id="pref-default-tab"
                  value={preferences.defaultTicketsTab}
                  onChange={(e) =>
                    setPreferences((prev) => ({
                      ...prev,
                      defaultTicketsTab: e.target.value,
                    }))
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-brand-600 focus:outline-none sm:max-w-xs"
                >
                  <option value="All">All Tickets</option>
                  <option value="Open">Open Tickets</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200/80 px-4">
                {[
                  {
                    key: "ticketStatusAlerts",
                    title: "Ticket status updates",
                    description:
                      "Show alerts when a ticket changes status or priority.",
                  },
                  {
                    key: "assignmentAlerts",
                    title: "Ticket assignments",
                    description:
                      "Highlight updates when tickets are assigned to a team leader.",
                  },
                  {
                    key: "announcementAlerts",
                    title: "Workspace announcements",
                    description:
                      "Stay notified about team-wide DeskFlow announcements.",
                  },
                  {
                    key: "compactTables",
                    title: "Compact table spacing",
                    description:
                      "Prefer denser spacing when reviewing tickets and users.",
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between gap-4 py-3.5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {item.description}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(preferences[item.key])}
                      onChange={(e) =>
                        setPreferences((prev) => ({
                          ...prev,
                          [item.key]: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                  </label>
                ))}
              </div>

              <div className="flex justify-end pt-1">
                <Button type="submit" variant="outline">
                  Save Preferences
                </Button>
              </div>
            </form>
          </section>
        </div>

        {/* Right: Account Summary + Session */}
        <aside className="min-w-0 space-y-5 lg:col-span-4">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Account Overview
            </h2>

            <div className="mt-4 flex items-center gap-3.5 border-b border-slate-100 pb-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-base font-bold text-white">
                {getInitials(displayName)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {displayName}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {displayEmail}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Account ID</dt>
                <dd className="font-semibold text-slate-900">
                  {formatAccountCode(user?.id)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Role</dt>
                <dd>
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      ROLE_STYLES[user?.role] || ROLE_STYLES.user
                    }`}
                  >
                    {roleLabel}
                  </span>
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Member Since</dt>
                <dd className="text-right font-medium text-slate-700">
                  {formatMemberSince(user?.created_at)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Quick Navigation & Session
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Jump back to your workspace or sign out of this browser session.
            </p>

            <div className="mt-4 space-y-2.5">
              <Link
                to="/dashboard"
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <span>Back to Dashboard</span>
                <span className="text-slate-400">&rsaquo;</span>
              </Link>

              <Link
                to="/tickets"
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <span>View Tickets</span>
                <span className="text-slate-400">&rsaquo;</span>
              </Link>

              {user?.role === "admin" && (
                <Link
                  to="/users"
                  className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <span>Manage Users</span>
                  <span className="text-slate-400">&rsaquo;</span>
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex w-full cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-rose-50/50 px-3.5 py-2.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
              >
                Log out of this session
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
