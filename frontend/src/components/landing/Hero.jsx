import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";
import inboxPreview from "../../assets/inbox-preview.png";

const highlights = [
  "Unified ticket inbox",
  "Smart priorities and assignment",
  "Team announcements and updates",
];

function CheckBadge() {
  return (
    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-100 text-brand-700">
      <svg
        className="h-2.5 w-2.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-brand-50/70 via-white to-white pt-14 pb-16 sm:pt-20 sm:pb-20">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl leading-tight font-bold tracking-tight text-black sm:text-5xl lg:text-6xl">
            Manage tickets, delight customers.
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Track, assign and resolve every request in one place. Give your team
            the clarity they need to respond faster and stay aligned.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button as={Link} to="/register" className="sm:min-w-44">
              Get Started Free
            </Button>
            <Button
              as={Link}
              to="/login"
              variant="outline"
              className="sm:min-w-36"
            >
              Sign In
            </Button>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
            {highlights.map((item) => (
              <span key={item} className="inline-flex items-center gap-2">
                <CheckBadge />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>

        {/* DeskFlow Inbox UI Preview Image */}
        <div className="mx-auto mt-12 max-w-5xl">
          <img
            src={inboxPreview}
            alt="DeskFlow Unified Ticket Inbox preview"
            draggable={false}
            className="block h-auto w-full select-none rounded-2xl"
          />
        </div>
      </Container>
    </section>
  );
}
