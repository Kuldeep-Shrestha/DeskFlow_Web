import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";
import inboxPreview from "../../assets/inbox-preview.png";

export default function Hero() {
  return (
    <section className="border-b border-slate-200 bg-white pt-14 pb-16 sm:pt-20 sm:pb-20">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl leading-tight font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            Manage tickets, delight customers.
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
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
        </div>

        <div className="mx-auto mt-12 max-w-5xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <img
            src={inboxPreview}
            alt="DeskFlow Unified Ticket Inbox preview"
            draggable={false}
            className="block h-auto w-full select-none"
          />
        </div>
      </Container>
    </section>
  );
}
