import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { Logo } from "../ui/Logo.jsx";

export const AuthLayout = ({ title, description, children, footer }) => (
  <div className="grid min-h-screen lg:grid-cols-2">
    <div className="relative hidden overflow-hidden bg-slate-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.45),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.25),transparent_50%)]" />
      <div className="relative">
        <Link to="/" className="inline-flex items-center gap-2.5 text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Stage<span className="text-brand-300">Finder</span>
          </span>
        </Link>
      </div>
      <div className="relative max-w-md">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-300">
          Internships, matched
        </p>
        <h2 className="mt-4 text-4xl font-bold leading-tight text-white">
          The right opportunity is closer than you think.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-300">
          Build your profile, discover roles scored against your skills, and manage every
          application in one clear workspace.
        </p>
        <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-white/10 pt-8">
          <div>
            <dt className="text-sm text-slate-400">For students</dt>
            <dd className="mt-1 text-sm font-medium text-white">
              Recommendations and application tracking
            </dd>
          </div>
          <div>
            <dt className="text-sm text-slate-400">For companies</dt>
            <dd className="mt-1 text-sm font-medium text-white">
              Offers, applicants, and status management
            </dd>
          </div>
        </dl>
      </div>
      <p className="relative text-xs text-slate-500">
        © {new Date().getFullYear()} StageFinder
      </p>
    </div>
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 lg:hidden">
          <Logo />
        </div>
        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          {description ? <p className="mt-2 text-sm text-slate-500">{description}</p> : null}
          <div className="mt-6">{children}</div>
        </div>
        {footer ? <div className="mt-6 text-center text-sm text-slate-500">{footer}</div> : null}
        <p className="mt-8 text-center text-xs text-slate-400">
          <Link to="/" className="hover:text-brand-600">
            Back to StageFinder
          </Link>
        </p>
      </div>
    </div>
  </div>
);
