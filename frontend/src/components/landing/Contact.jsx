import { useState } from "react";
import Container from "../layout/Container";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { MailIcon, UserIcon } from "../ui/Icons";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSent(false);

    if (form.name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.message.trim().length < 10) {
      setError("Please enter a message of at least 10 characters.");
      return;
    }

    setSent(true);
    setForm({ name: "", email: "", message: "" });
  }

  return (
    <section id="contact" className="scroll-mt-16 py-16 sm:py-20">
      <Container>
        <div className="grid gap-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              Contact
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Get in touch with us
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Have questions about setting up DeskFlow for your company,
              hospital, or team? Send us a message and we&apos;ll get back to
              you.
            </p>

            <div className="mt-7 space-y-4 text-sm text-slate-700">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <MailIcon />
                </span>
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="font-semibold text-slate-900">
                    support@deskflow.app
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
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
                </span>
                <div>
                  <p className="text-xs text-slate-500">Support hours</p>
                  <p className="font-semibold text-slate-900">
                    Mon – Fri, 9:00 AM – 6:00 PM
                  </p>
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 sm:p-6 lg:col-span-7"
          >
            <Alert type="error">{error}</Alert>
            {sent && (
              <Alert type="success">
                Thanks for reaching out! Your message has been received.
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="contact-name"
                name="name"
                label="Your name"
                placeholder="John Doe"
                leftIcon={<UserIcon />}
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
              />
              <Input
                id="contact-email"
                name="email"
                type="email"
                label="Email address"
                placeholder="you@company.com"
                leftIcon={<MailIcon />}
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="contact-message"
                className="text-xs font-semibold text-slate-700"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                placeholder="Tell us about your team or question..."
                value={form.message}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, message: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none"
              />
            </div>

            <Button type="submit" className="w-full sm:w-auto sm:min-w-40">
              Send Message
            </Button>
          </form>
        </div>
      </Container>
    </section>
  );
}
