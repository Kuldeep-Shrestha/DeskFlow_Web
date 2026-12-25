import { useState } from "react";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import { createTicket, updateTicket } from "../../api/tickets";

const CATEGORIES = [
  "General",
  "Account & Login",
  "Technical Issue",
  "Billing",
  "Feature Request",
];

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

export default function TicketFormModal({
  ticket,
  isAdmin,
  leaders = [],
  onClose,
  onSaved,
}) {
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
                (Optional &middot; PNG, JPG, WebP, GIF, or PDF, max 5 MB)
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
