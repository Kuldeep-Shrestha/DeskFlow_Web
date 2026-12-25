import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
        404 &middot; Page Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        The link may be broken or the page may have moved.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button as={Link} to="/">
          Back to Home
        </Button>
        <Button as={Link} to="/dashboard" variant="outline">
          Go to Dashboard
        </Button>
      </div>
    </div>
  );
}
