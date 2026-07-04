import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth.jsx";

function Tab({ to, children, active }) {
  return (
    <NavLink
      to={to}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
        active ? "bg-black/5 text-ink" : "text-black/55 hover:text-ink"
      }`}
    >
      {children}
    </NavLink>
  );
}

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const onDashboard = pathname === "/";

  const doLogout = () => {
    logout();
    nav("/login");
  };

  return (
    <div className="min-h-screen print:min-h-0">
      <header className="no-print sticky top-0 z-10 border-b border-black/10 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <NavLink to="/" className="flex items-center gap-2 font-semibold text-ink">
            <span className="text-gold">◎</span> Allergen manager
          </NavLink>
          <nav className="flex items-center gap-1">
            <Tab to="/" active={onDashboard}>Dashboard</Tab>
            <Tab to="/dish-library" active={pathname.startsWith("/dish-library")}>Dish library</Tab>
            <Tab to="/logs" active={pathname.startsWith("/logs")}>Logs</Tab>
            {user && (
              <div className="ml-2 flex items-center gap-2 border-l border-black/10 pl-3">
                <span className="text-sm font-medium text-ink">{user.display_name}</span>
                <button onClick={doLogout} className="text-sm text-black/50 hover:text-red-600">Log out</button>
              </div>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 print:max-w-none print:p-0 print:mx-0">{children}</main>
    </div>
  );
}
