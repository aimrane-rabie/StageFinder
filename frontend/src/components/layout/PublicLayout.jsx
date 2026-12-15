import { Link, NavLink, Outlet } from "react-router-dom";
import { BriefcaseBusiness, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { Logo } from "../ui/Logo.jsx";
import { Button } from "../ui/Button.jsx";
import { Avatar } from "../ui/Avatar.jsx";
import { getDisplayName } from "../../utils/format.js";

const NAV_LINKS = [
  { to: "/internships", label: "Internships" },
  { to: "/#how-it-works", label: "How it works" },
  { to: "/#for-companies", label: "For companies" },
];

const PublicNavbar = () => {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [user]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link
                to={user.role === "student" ? "/student/dashboard" : "/company/dashboard"}
                className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <Avatar name={getDisplayName(user)} size="sm" />
                {getDisplayName(user)}
              </Link>
              <Button to={user.role === "student" ? "/student/dashboard" : "/company/dashboard"} size="sm">
                Dashboard
              </Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button to="/register" size="sm">
                Get started
              </Button>
            </>
          )}
        </div>
        <button
          type="button"
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
          onClick={() => setMenuOpen((current) => !current)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {menuOpen ? (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <nav className="container-page flex flex-col gap-1 py-3" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              {user ? (
                <Button
                  to={user.role === "student" ? "/student/dashboard" : "/company/dashboard"}
                  onClick={() => setMenuOpen(false)}
                >
                  Go to dashboard
                </Button>
              ) : (
                <>
                  <Button to="/login" variant="outline" onClick={() => setMenuOpen(false)}>
                    Log in
                  </Button>
                  <Button to="/register" onClick={() => setMenuOpen(false)}>
                    Create account
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
};

const Footer = () => (
  <footer className="border-t border-slate-200 bg-white">
    <div className="container-page grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
      <div className="sm:col-span-2">
        <Logo />
        <p className="mt-3 max-w-sm text-sm text-slate-500">
          A focused platform where students and companies meet around meaningful internship
          opportunities.
        </p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Platform</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-500">
          <li>
            <Link to="/internships" className="hover:text-brand-600">
              Browse internships
            </Link>
          </li>
          <li>
            <Link to="/register" className="hover:text-brand-600">
              Create an account
            </Link>
          </li>
          <li>
            <Link to="/login" className="hover:text-brand-600">
              Log in
            </Link>
          </li>
        </ul>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Audience</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-500">
          <li className="flex items-center gap-2">
            <BriefcaseBusiness className="h-4 w-4 text-brand-500" />
            Students
          </li>
          <li className="flex items-center gap-2">
            <BriefcaseBusiness className="h-4 w-4 text-brand-500" />
            Companies
          </li>
        </ul>
      </div>
    </div>
    <div className="border-t border-slate-100 py-5">
      <p className="container-page text-xs text-slate-400">
        © {new Date().getFullYear()} StageFinder. All rights reserved.
      </p>
    </div>
  </footer>
);

export const PublicLayout = () => (
  <div className="flex min-h-screen flex-col">
    <PublicNavbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);
