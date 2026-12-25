import Button from "../ui/Button";

function formatTicketCode(id) {
  return `#TKT-${String(id).padStart(3, "0")}`;
}

export default function DeleteTicketModal({
  ticket,
  deleting,
  onCancel,
  onConfirm,
}) {
  if (!ticket) return null;

  return (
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
          Delete {formatTicketCode(ticket.id)}?
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          This will permanently delete &ldquo;{ticket.subject}&rdquo;. This
          action cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete Ticket"}
          </button>
        </div>
      </div>
    </div>
  );
}
