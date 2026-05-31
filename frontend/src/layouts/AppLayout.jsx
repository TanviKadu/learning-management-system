import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { BookOpen, GraduationCap, Home, LayoutDashboard, LogOut, Moon, Sparkles, Sun, UserCog } from "lucide-react";
import { useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const dashboardPath = user?.role === "admin" ? "/admin" : user?.role === "instructor" ? "/instructor" : "/student";
  const navClass = ({ isActive }) =>
    `inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
      isActive
        ? "bg-blue-50 text-brand shadow-sm dark:bg-teal-500/10 dark:text-teal-200"
        : "text-slate-600 hover:bg-white hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
    }`;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-white/70 bg-white/80 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/75">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="group inline-flex items-center gap-2 text-lg font-black text-slate-950 transition hover:text-brand dark:text-white dark:hover:text-teal-200 sm:text-xl">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white shadow-glow transition group-hover:-rotate-3 group-hover:scale-105 dark:bg-teal-500 dark:text-slate-950">
              <GraduationCap size={22} />
            </span>
            <span className="hidden sm:inline">Simple LMS</span>
          </Link>
          <nav className="hidden items-center rounded-xl border border-slate-200/80 bg-slate-50/80 p-1 dark:border-slate-800 dark:bg-slate-900/70 md:flex">
            <NavLink to="/" className={navClass}><Home size={17} /> Home</NavLink>
            {user && <NavLink to={dashboardPath} className={navClass}><LayoutDashboard size={17} /> Dashboard</NavLink>}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <button className="btn-secondary px-3" onClick={() => setDark(!dark)} title="Toggle dark mode" aria-label="Toggle dark mode">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {user ? (
              <>
                <Link to="/profile" className="btn-secondary hidden max-w-44 truncate sm:inline-flex"><UserCog size={17} /> {user.name}</Link>
                <button onClick={handleLogout} className="btn-primary"><LogOut size={17} /><span className="hidden sm:inline">Logout</span></button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary hidden sm:inline-flex">Login</Link>
                <Link to="/register" className="btn-primary">Register</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
        <Outlet />
      </main>

      <footer className="mt-8 border-t border-white/70 bg-white/50 backdrop-blur dark:border-slate-800 dark:bg-slate-950/50">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="inline-flex items-center gap-2">
            <Sparkles size={16} className="text-brand dark:text-teal-300" />
            Learn, teach, quiz, repeat.
          </div>
          <p>Simple LMS</p>
        </div>
      </footer>
    </div>
  );
}

export function DashboardShell({ title, links, children }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
      <aside className="surface h-fit p-4 lg:sticky lg:top-24">
        <h2 className="mb-4 text-lg font-black text-slate-950 dark:text-white">{title}</h2>
        <div className="grid gap-1.5">
          {links.map((item) => (
            <a key={item.label} href={item.href} className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-brand dark:text-slate-300 dark:hover:bg-teal-500/10 dark:hover:text-teal-200">
              <BookOpen size={16} /> {item.label}
            </a>
          ))}
        </div>
      </aside>
      <section className="min-w-0 animate-fade-up">{children}</section>
    </div>
  );
}
