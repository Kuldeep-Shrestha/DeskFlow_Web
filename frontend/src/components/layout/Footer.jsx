import { Link } from "react-router-dom";
import Container from "./Container";
import deskflowBrand from "../../assets/deskflow-brand.png";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 py-10">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex w-fit items-center"
          >
            <img
              src={deskflowBrand}
              alt="DeskFlow"
              draggable={false}
              className="h-8 w-auto select-none"
            />
          </Link>
          <p className="text-xs text-slate-500">
            Track, assign and resolve every customer request in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
          <a href="/#features" className="hover:text-brand-600">
            Features
          </a>
          <a href="/#use-cases" className="hover:text-brand-600">
            Use cases
          </a>
          <a href="/#contact" className="hover:text-brand-600">
            Contact
          </a>
          <Link to="/login" className="hover:text-brand-600">
            Sign in
          </Link>
          <Link to="/register" className="hover:text-brand-600">
            Create account
          </Link>
          <Link to="/terms" className="hover:text-brand-600">
            Terms of Service
          </Link>
        </div>
      </Container>

      <Container className="mt-6 border-t border-slate-200/80 pt-6">
        <p className="text-xs text-slate-500">
          &copy; {new Date().getFullYear()} DeskFlow. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
