import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import EventDetail from "./pages/EventDetail.jsx";
import AllergenEntry from "./pages/AllergenEntry.jsx";
import PreviewPrint from "./pages/PreviewPrint.jsx";
import Logs from "./pages/Logs.jsx";
import Login from "./pages/Login.jsx";
import { useAuth } from "./lib/auth.jsx";

function Placeholder({ title }) {
  return (
    <div className="card p-10 text-center text-black/50">
      <h1 className="text-xl font-semibold text-ink">{title}</h1>
      <p className="mt-2 text-sm">This section is coming soon.</p>
    </div>
  );
}

// Wraps protected routes: redirects to /login when not signed in, otherwise shows the app shell.
function ProtectedLayout() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/events/:id/allergens" element={<AllergenEntry />} />
        <Route path="/events/:id/preview" element={<PreviewPrint />} />
        <Route path="/dish-library" element={<Placeholder title="Dish library" />} />
        <Route path="/logs" element={<Logs />} />
        <Route path="*" element={<Placeholder title="Not found" />} />
      </Route>
    </Routes>
  );
}
