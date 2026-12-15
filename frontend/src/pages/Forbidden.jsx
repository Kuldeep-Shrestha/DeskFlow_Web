import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import { DeskFlowLogo } from "../components/ui/Icons";

export default function Forbidden() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 text-center">
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white">
          <DeskFlowLogo className="h-5 w-5" />
        </span>
        <span>DeskFlow</span>
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <line x1="9" x2="15" y1="9" y2="15" />
            <line x1="15" x2="9" y1="9" y2="15" />
          </svg>
        </div>

        <p className="mt-4 text-xs font-semibold tracking-wider text-rose-600 uppercase">
          403 &middot; Access Denied
        </p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
          Admin access required
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          You don&apos;t have permission to view this page. Contact your
          workspace administrator if you think this is a mistake.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Button as={Link} to="/dashboard">
            Back to Dashboard
          </Button>
          <Button as={Link} to="/" variant="outline">
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
