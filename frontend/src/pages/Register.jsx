import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const user = await register(form);
      navigate(user.role === "instructor" ? "/instructor" : user.role === "admin" ? "/admin" : "/student");
    } catch {
      setError("Registration failed. Try another email.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="surface mx-auto max-w-lg animate-fade-up space-y-4 p-6 sm:p-8">
      <span className="eyebrow">Join the classroom</span>
      <h1 className="text-3xl font-black text-slate-950 dark:text-white">Create Account</h1>
      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</div>}
      <input className="input" placeholder="Full name" value={form.name} onChange={(e) => update("name", e.target.value)} required />
      <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
      <input className="input" placeholder="Password" type="password" value={form.password} onChange={(e) => update("password", e.target.value)} required />
      <select className="input" value={form.role} onChange={(e) => update("role", e.target.value)}>
        <option value="student">Student</option>
        <option value="instructor">Instructor</option>
        <option value="admin">Admin</option>
      </select>
      <button className="btn-primary w-full">Register</button>
    </form>
  );
}
