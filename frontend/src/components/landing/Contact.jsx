import { Link } from "react-router-dom";
import Container from "../layout/Container";
import { MailIcon } from "../ui/Icons";

const contactCards = [
  {
    title: "Email Support",
    value: "support@deskflow.app",
    description: "Send us a question anytime and our team will respond.",
    href: "mailto:support@deskflow.app",
    icon: <MailIcon />,
  },
  {
    title: "Support Hours",
    value: "Mon – Fri, 9:00 AM – 6:00 PM",
    description: "Live support coverage for workspace admins and team leaders.",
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
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    title: "Helpdesk Portal",
    value: "Track your requests",
    description: "Already have an account? Sign in to submit or check tickets.",
    to: "/login",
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
        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      </svg>
    ),
  },
];

export default function Contact() {
  return (
    <section id="contact" className="scroll-mt-16 py-16 sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
            Contact
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Get in touch with us
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Have questions about setting up DeskFlow for your company, hospital,
            or team? Reach out to our team directly.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {contactCards.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                {item.icon}
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-500">
                {item.title}
              </h3>
              {item.href ? (
                <a
                  href={item.href}
                  className="mt-1 block text-base font-bold text-slate-900 hover:text-brand-600"
                >
                  {item.value}
                </a>
              ) : item.to ? (
                <Link
                  to={item.to}
                  className="mt-1 block text-base font-bold text-brand-600 hover:text-brand-700"
                >
                  {item.value} &rarr;
                </Link>
              ) : (
                <p className="mt-1 text-base font-bold text-slate-900">
                  {item.value}
                </p>
              )}
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
