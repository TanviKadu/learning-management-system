import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("student@example.com");
  const [password, setPassword] = useState("student123");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const user = await login(email, password);
      navigate(user.role === "admin" ? "/admin" : user.role === "instructor" ? "/instructor" : "/student");
    } catch {
      setError("Invalid email or password");
    }
  }

  return (
    <div className="surface mx-auto grid max-w-5xl animate-fade-up overflow-hidden md:grid-cols-2">
      <div className="relative hidden md:block">
        <img className="h-full min-h-[540px] object-cover" src="https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=900&q=80" alt="Online class" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 text-white">
          <p className="text-2xl font-black">Welcome back</p>
          <p className="mt-2 text-sm text-white/80">Pick up your courses and quiz progress.</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-8">
        <span className="eyebrow">Sign in</span>
        <h1 className="text-3xl font-black text-slate-950 dark:text-white">Login</h1>
        <p className="text-sm text-slate-500">Demo: student@example.com / student123</p>
        {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</div>}
        <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn-primary w-full" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
        <p className="text-sm">No account? <Link className="font-semibold text-brand" to="/register">Register</Link></p>
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950/80 dark:text-slate-300">
          Admin: admin@example.com / admin123<br />
          Instructor: instructor@example.com / instructor123
        </div>
      </form>
    </div>
  );
}
