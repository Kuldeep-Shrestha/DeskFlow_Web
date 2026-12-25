import Button from "../ui/Button";

export default function DeleteUserModal({
  user,
  deleting,
  onCancel,
  onConfirm,
}) {
  if (!user) return null;

  return (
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
          Delete {user.name}?
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          This will permanently remove {user.email} from DeskFlow. Existing
          tickets created by this user will remain unassigned to an author.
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
            {deleting ? "Deleting..." : "Delete User"}
          </button>
        </div>
      </div>
    </div>
  );
}
