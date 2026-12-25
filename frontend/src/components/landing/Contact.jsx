import { Link } from "react-router-dom";
import Container from "../layout/Container";

export default function Contact() {
  return (
    <section id="contact" className="scroll-mt-16 py-16 sm:py-20">
      <Container>
        <div className="grid gap-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Get in touch with us
            </h2>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
              Have questions about setting up DeskFlow for your company,
              hospital, or team? Reach out directly.
            </p>
          </div>

          <dl className="divide-y divide-slate-200 lg:col-span-6">
            <div className="flex flex-col justify-between gap-1 py-3.5 first:pt-0 sm:flex-row sm:items-center">
              <dt className="text-xs font-semibold text-slate-500 uppercase">
                Email
              </dt>
              <dd>
                <a
                  href="mailto:support@deskflow.app"
                  className="text-sm font-semibold text-slate-900 hover:text-brand-600"
                >
                  support@deskflow.app
                </a>
              </dd>
            </div>

            <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center">
              <dt className="text-xs font-semibold text-slate-500 uppercase">
                Support Hours
              </dt>
              <dd className="text-sm font-medium text-slate-800">
                Mon &ndash; Fri, 9:00 AM &ndash; 6:00 PM
              </dd>
            </div>

            <div className="flex flex-col justify-between gap-1 py-3.5 last:pb-0 sm:flex-row sm:items-center">
              <dt className="text-xs font-semibold text-slate-500 uppercase">
                Portal
              </dt>
              <dd>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  Sign in to track tickets &rarr;
                </Link>
              </dd>
            </div>
          </dl>
        </div>
      </Container>
    </section>
  );
}
