import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

const features = [
  {
    title: "Unified ticket inbox",
    description:
      "Collect support requests, web submissions, and internal issues in one organized, searchable queue.",
    icon: (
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
        <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
        <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
      </svg>
    ),
  },
  {
    title: "Clear priorities and assignment",
    description:
      "Tag urgency levels and route every ticket to a team leader so critical requests never slip.",
    icon: (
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
        <path d="M12 20V10" />
        <path d="M18 20V4" />
        <path d="M6 20v-4" />
      </svg>
    ),
  },
  {
    title: "File attachments built in",
    description:
      "Attach screenshots or PDF documents directly to tickets with type checks and instant download.",
    icon: (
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
        <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
      </svg>
    ),
  },
  {
    title: "Status tracking",
    description:
      "Move tickets cleanly through Open, In Progress, Resolved, and Closed with bulk status updates for admins.",
    icon: (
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
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
  {
    title: "Role-based access",
    description:
      "Separate permissions across admins, team leaders, and users so everyone sees what applies to them.",
    icon: (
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
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    title: "Session & account security",
    description:
      "Protected with bcrypt password hashing, HTTP-only auth cookies, and profile management.",
    icon: (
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
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
];

const steps = [
  {
    step: "01",
    title: "Submit the request",
    description:
      "Users log an issue with priority, category, and optional screenshots or PDF files.",
  },
  {
    step: "02",
    title: "Assign an owner",
    description:
      "Admins triage incoming tickets, set status, and assign work directly to team leaders.",
  },
  {
    step: "03",
    title: "Track to resolution",
    description:
      "Live dashboard counts and filterable queues keep requesters and admins aligned until closed.",
  },
];

export default function Features() {
  return (
    <>
      <section id="features" className="scroll-mt-16 py-16 sm:py-20">
        <Container>
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything your helpdesk needs
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Built to keep support teams fast, organized, and aligned from the
              first ticket to final resolution.
            </p>
          </div>

          <div className="mt-10 grid overflow-hidden rounded-xl border-t border-l border-slate-200 bg-white sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="border-r border-b border-slate-200 p-6"
              >
                <div className="inline-flex items-center gap-2 text-brand-600">
                  {feature.icon}
                  <h3 className="text-base font-semibold text-slate-900">
                    {feature.title}
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section
        id="how-it-works"
        className="scroll-mt-16 border-y border-slate-200 bg-slate-50 py-16 sm:py-20"
      >
        <Container>
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              From inbox chaos to clear resolution
            </h2>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((item) => (
              <div key={item.step} className="border-t-2 border-brand-600 pt-5">
                <p className="text-xs font-semibold tracking-wide text-brand-600">
                  Step {item.step}
                </p>
                <h3 className="mt-2 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-col justify-between gap-6 rounded-2xl bg-brand-700 px-6 py-10 text-white sm:px-10 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Ready to organize your support queue?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-blue-100 sm:text-base">
                Create your DeskFlow workspace and bring every ticket into one
                clear inbox.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button
                as={Link}
                to="/register"
                className="border border-white/25 hover:bg-brand-500"
              >
                Create Free Account
              </Button>
              <Button
                as={Link}
                to="/login"
                variant="ghost"
                className="border border-white/30 text-white hover:bg-white/10"
              >
                Sign In
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
