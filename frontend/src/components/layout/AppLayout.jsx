import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Building2,
  Compass,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { conversationsApi } from "../../api/conversations.js";
import { Logo } from "../ui/Logo.jsx";
import { Avatar } from "../ui/Avatar.jsx";
import { getDisplayName } from "../../utils/format.js";

const STUDENT_NAV = [
  { to: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/internships", label: "Browse internships", icon: Compass },
  { to: "/student/recommendations", label: "Recommended", icon: Sparkles },
  { to: "/student/applications", label: "My applications", icon: FileText },
  { to: "/student/messages", label: "Messages", icon: MessageSquare, counter: true },
  { to: "/student/profile", label: "Profile", icon: UserRound },
];

const COMPANY_NAV = [
  { to: "/company/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/company/internships", label: "Manage internships", icon: BriefcaseBusiness },
  { to: "/company/applicants", label: "Applicants", icon: Users },
  { to: "/company/messages", label: "Messages", icon: MessageSquare, counter: true },
  { to: "/company/profile", label: "Profile", icon: Building2 },
];

const getNavItems = (role) => (role === "company" ? COMPANY_NAV : STUDENT_NAV);

const SidebarContent = ({ user, unreadCount, onNavigate, onLogout }) => {
  const items = getNavItems(user.role);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <Logo to={user.role === "student" ? "/student/dashboard" : "/company/dashboard"} />
        <button
          type="button"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          onClick={onNavigate}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="px-4 pt-5">
        {user.role === "company" ? (
          <Link
            to="/company/internships/new"
            onClick={onNavigate}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            Post internship
          </Link>
        ) : null}
        <p className="mt-5 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          {user.role === "student" ? "Student workspace" : "Company workspace"}
        </p>
      </div>
      <nav className="mt-2 flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Workspace navigation">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="flex-1">{item.label}</span>
              {item.counter && unreadCount > 0 ? (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              ) : null}
            </NavLink>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <Avatar name={getDisplayName(user)} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{getDisplayName(user)}</p>
            <p className="text-xs capitalize text-slate-500">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-rose-600"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navItems = useMemo(() => getNavItems(user.role), [user.role]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;

    const loadUnread = async () => {
      try {
        const count = await conversationsApi.unreadCount();
        if (active) {
          setUnreadCount(count);
        }
      } catch {
        return;
      }
    };

    loadUnread();
    const interval = window.setInterval(loadUnread, 20000);
    const handleUnread = (event) => setUnreadCount(event.detail ?? 0);

    window.addEventListener("stagefinder:unread", handleUnread);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("stagefinder:unread", handleUnread);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const currentItem = navItems.find(
    (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`),
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <SidebarContent
          user={user}
          unreadCount={unreadCount}
          onNavigate={() => setMobileOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative h-full w-72 max-w-[85%] bg-white shadow-float animate-fadeIn">
            <SidebarContent
              user={user}
              unreadCount={unreadCount}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {currentItem?.label || "Workspace"}
            </p>
            <p className="hidden text-xs text-slate-400 sm:block">
              StageFinder {user.role === "student" ? "student" : "company"} workspace
            </p>
          </div>
          <Link
            to={user.role === "student" ? "/student/messages" : "/company/messages"}
            className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label={`Messages${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          >
            <MessageSquare className="h-5 w-5" />
            {unreadCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </Link>
          <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex">
            <Avatar name={getDisplayName(user)} size="sm" />
            <div className="max-w-[10rem]">
              <p className="truncate text-sm font-semibold text-slate-900">{getDisplayName(user)}</p>
              <p className="text-xs capitalize text-slate-400">{user.role}</p>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
