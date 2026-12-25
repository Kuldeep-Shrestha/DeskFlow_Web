import { Link } from "react-router-dom";
import { DeskFlowLogo } from "../ui/Icons";

const highlights = [
  "Unified ticket inbox for requests and attachments",
  "Role-based assignment across admins and leaders",
  "Real-time status tracking from Open to Closed",
];

export default function AuthCard({
  headerIcon = null,
  title,
  subtitle,
  children,
  footer,
}) {
  return (
    <div className="flex min-h-screen flex-col bg-white lg:flex-row">
      {/* Left branded panel */}
      <aside className="flex flex-col justify-between bg-brand-700 px-8 py-10 text-white sm:px-12 lg:w-[44%] lg:py-12 xl:w-[42%] xl:px-16">
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-2.5 text-xl font-bold tracking-tight text-white"
        >
          <DeskFlowLogo className="h-7 w-7 text-white" />
          <span>DeskFlow</span>
        </Link>

        <div className="my-12 lg:my-0">
          <h2 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
            Manage tickets,
            <br />
            delight customers.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-blue-100 sm:text-base">
            Track, assign and resolve every request in one place.
          </p>

          <ul className="mt-8 space-y-2.5 border-t border-white/15 pt-6 text-sm text-blue-50">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="text-blue-200">&bull;</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-blue-200/80">
          &copy; {new Date().getFullYear()} DeskFlow. All rights reserved.
        </p>
      </aside>

      {/* Right form panel */}
      <main className="flex flex-1 items-center justify-center bg-white px-6 py-12 sm:px-10 xl:px-16">
        <div className="w-full max-w-md">
          {headerIcon && (
            <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-brand-600">
              {headerIcon}
            </div>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-7">{children}</div>
          {footer && (
            <div className="mt-6 text-center text-xs text-slate-500">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
