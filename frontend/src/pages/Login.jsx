import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth.jsx";

export default function Login() {
  const nav = useNavigate();
  const { login, signup } = useAuth();
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [form, setForm] = useState({ username: "", password: "", display_name: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "login") {
        await login({ username: form.username, password: form.password });
      } else {
        await signup(form);
      }
      nav("/");
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(detail || "Something went wrong. Is the backend running?");
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <form onSubmit={submit} className="card w-full max-w-sm p-7">
        <div className="flex items-center gap-2 font-semibold text-ink">
          <span className="text-gold">◎</span> Allergen manager
        </div>
        <h1 className="mt-4 text-xl font-bold text-ink">
          {mode === "login" ? "Sign in" : "Create an account"}
        </h1>
        <p className="meta mt-1">East Midlands Conference Centre</p>

        <div className="mt-5 space-y-3">
          {mode === "signup" && (
            <label className="block text-sm">
              <span className="text-black/55">Display name</span>
              <input value={form.display_name} onChange={set("display_name")} placeholder="Pawan K" className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2" />
            </label>
          )}
          <label className="block text-sm">
            <span className="text-black/55">Username</span>
            <input required value={form.username} onChange={set("username")} autoComplete="username" className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2" />
          </label>
          <label className="block text-sm">
            <span className="text-black/55">Password</span>
            <input required type="password" value={form.password} onChange={set("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2" />
          </label>
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={busy} className="btn-primary mt-5 w-full">
          {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
        </button>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError("");
          }}
          className="mt-4 w-full text-sm text-black/55 hover:text-ink"
        >
          {mode === "login" ? "No account? Create one" : "Already have an account? Sign in"}
        </button>
      </form>
    </div>
  );
}
